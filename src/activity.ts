
import { basename, dirname, relative, sep } from 'node:path';
import type { Selection, TextDocument, TextEditor } from 'vscode';
import {
	debug,
	env,
	window,
	workspace,
	languages,
	DiagnosticSeverity,
} from 'vscode';

import {
	CONFIG_KEYS,
	CURSOR_IMAGE_KEY,
	DEBUG_IMAGE_KEY,
	EMPTY,
	FAKE_EMPTY,
	FILE_SIZES,
	IDLE_IMAGE_KEY,
	REPLACE_KEYS,
	UNKNOWN_GIT_BRANCH,
	UNKNOWN_GIT_REPO_NAME,
	VSCODE_IMAGE_KEY,
	VSCODE_INSIDERS_IMAGE_KEY,
} from './constants';

import { log, LogLevel } from './logger';
import {
	getConfig,
	getGit,
	resolveFileIcon,
	toLower,
	toTitle,
	toUpper,
} from './util';

/* ============================================================
 * Discord Rich Presence
 * Activity Management Engine
 * ============================================================ */

const ACTIVITY_TEXT_LIMIT = 128;
const FILE_SIZE_BASE = 1_000;

type GitApi = Awaited<ReturnType<typeof getGit>>;
type Repository = NonNullable<GitApi>['repositories'][number];
type Configuration = ReturnType<typeof getConfig>;

interface ActivityPayload {
	buttons?: { label: string; url: string }[] | undefined;
	details?: string | undefined;
	instance?: boolean | undefined;
	joinSecret?: string | undefined;
	largeImageKey?: string | undefined;
	largeImageText?: string | undefined;
	matchSecret?: string | undefined;
	partyId?: string | undefined;
	partyMax?: number | undefined;
	partySize?: number | undefined;
	smallImageKey?: string | undefined;
	smallImageText?: string | undefined;
	spectateSecret?: string | undefined;
	startTimestamp?: number | null | undefined;
	state?: string | undefined;
	type?: number | undefined;
}

interface ActivityContext {
	editor: TextEditor | undefined;
	repository: Repository | undefined;
	config: Configuration;
	appName: string;
	isDebugging: boolean;
	fileIcon: string;
}

type Replacement = readonly [string, string];

/* ============================================================
 * Text Utilities
 * ============================================================ */

function replaceTokens(
	value: string,
	replacements: readonly Replacement[],
): string {
	let result = value;

	for (const [token, replacement] of replacements) {
		if (!token) continue;

		result = result.split(token).join(replacement);
	}

	return result;
}

function normaliseText(value: string): string {
	const result = value
		.replace(/[\r\n\t]+/g, ' ')
		.trim();

	if (!result.length) {
		return FAKE_EMPTY.repeat(2);
	}

	if (result.length > ACTIVITY_TEXT_LIMIT) {
		return `${result.slice(0, ACTIVITY_TEXT_LIMIT - 1)}â€¦`;
	}

	return result.padEnd(2, FAKE_EMPTY);
}

function configText(
	config: Configuration,
	key: CONFIG_KEYS,
): string {
	const value = config[key];

	return typeof value === 'string' ? value : EMPTY;
}

/* ============================================================
 * Git Repository Management
 * ============================================================ */

async function resolveRepository(
	editor: TextEditor | undefined,
): Promise<Repository | undefined> {
	try {
		const git = await getGit();

		if (!git?.repositories.length) {
			return undefined;
		}

		if (editor) {
			const filePath = editor.document.uri.fsPath;

			const matchingRepositories = git.repositories
				.filter((repository) => {
					const path = relative(
						repository.rootUri.fsPath,
						filePath,
					);

					return (
						path === '' ||
						(
							path !== '..' &&
							!path.startsWith(`..${sep}`) &&
							!require('node:path').isAbsolute(path)
						)
					);
				})
				.sort(
					(a, b) =>
						b.rootUri.fsPath.length -
						a.rootUri.fsPath.length,
				);

			if (matchingRepositories.length) {
				return matchingRepositories[0];
			}
		}

		return (
			git.repositories.find(
				(repository) => repository.ui.selected,
			) ?? git.repositories[0]
		);
	} catch (error) {
		log(
			LogLevel.Error,
			`Failed to resolve Git repository: ${String(error)}`,
		);

		return undefined;
	}
}

function sanitiseRepositoryUrl(
	remote: string | undefined,
): string | undefined {
	if (!remote) return undefined;

	try {
		let value = remote.trim();

		const scpMatch = value.match(
			/^[^@\s]+@([^:\s]+):(.+)$/,
		);

		if (scpMatch) {
			value = `https://${scpMatch[1]}/${scpMatch[2]}`;
		}

		const url = new URL(value);

		if (url.protocol === 'ssh:') {
			const path = url.pathname;
			value = `https://${url.hostname}${path}`;

			return sanitiseRepositoryUrl(value);
		}

		if (
			url.protocol !== 'https:' &&
			url.protocol !== 'http:'
		) {
			return undefined;
		}

		url.username = '';
		url.password = '';
		url.search = '';
		url.hash = '';

		url.pathname = url.pathname
			.replace(/\/+$/, '')
			.replace(/\.git$/i, '');

		return url.toString();
	} catch {
		return undefined;
	}
}

function getRepositoryRemote(
	repository: Repository | undefined,
): string | undefined {
	const remotes = repository?.state.remotes;

	if (!remotes?.length) return undefined;

	const remote =
		remotes.find((item) => item.name === 'origin') ??
		remotes[0];

	return sanitiseRepositoryUrl(remote?.fetchUrl);
}

function getRepositoryName(
	repository: Repository | undefined,
): string {
	if (!repository) return UNKNOWN_GIT_REPO_NAME;

	const remote = getRepositoryRemote(repository);

	if (remote) {
		try {
			const parts = new URL(remote)
				.pathname
				.split('/')
				.filter(Boolean);

			const name = parts[parts.length - 1];

			if (name) return decodeURIComponent(name);
		} catch {
			// Fall back to the local repository name.
		}
	}

	return (
		basename(repository.rootUri.fsPath) ||
		UNKNOWN_GIT_REPO_NAME
	);
}

function getRepositoryBranch(
	repository: Repository | undefined,
): string {
	return (
		repository?.state.HEAD?.name ??
		UNKNOWN_GIT_BRANCH
	);
}

/* ============================================================
 * File Statistics
 * ============================================================ */

async function getFileSize(
	document: TextDocument,
): Promise<string> {
	let size: number;

	try {
		if (document.isDirty || document.isUntitled) {
			size = Buffer.byteLength(
				document.getText(),
				'utf8',
			);
		} else {
			const stats = await workspace.fs.stat(
				document.uri,
			);

			size = stats.size;
		}
	} catch {
		size = Buffer.byteLength(
			document.getText(),
			'utf8',
		);
	}

	let unit = 0;

	while (
		size >= FILE_SIZE_BASE &&
		unit < FILE_SIZES.length - 1
	) {
		size /= FILE_SIZE_BASE;
		unit++;
	}

	const formattedSize =
		unit === 0 ? size.toString() : size.toFixed(2);

	return `${formattedSize}${FILE_SIZES[unit] ?? ''}`;
}

function getErrorCount(document: TextDocument): number {
	return languages
		.getDiagnostics(document.uri)
		.filter(
			(diagnostic) =>
				diagnostic.severity ===
				DiagnosticSeverity.Error,
		).length;
}

async function fileDetails(
	raw: string,
	document: TextDocument,
	selection: Selection,
	repository: Repository | undefined,
): Promise<string> {
	const replacements: Replacement[] = [
		[
			REPLACE_KEYS.TotalLines,
			document.lineCount.toLocaleString(),
		],
		[
			REPLACE_KEYS.CurrentLine,
			(selection.active.line + 1).toLocaleString(),
		],
		[
			REPLACE_KEYS.CurrentColumn,
			(selection.active.character + 1).toLocaleString(),
		],
		[
			REPLACE_KEYS.GitBranch,
			getRepositoryBranch(repository),
		],
		[
			REPLACE_KEYS.GitRepoName,
			getRepositoryName(repository),
		],
	];

	if (raw.includes(REPLACE_KEYS.CurrentErrors)) {
		replacements.push([
			REPLACE_KEYS.CurrentErrors,
			getErrorCount(document).toLocaleString(),
		]);
	}

	if (raw.includes(REPLACE_KEYS.FileSize)) {
		replacements.push([
			REPLACE_KEYS.FileSize,
			await getFileSize(document),
		]);
	}

	return replaceTokens(raw, replacements);
}

/* ============================================================
 * Workspace Information
 * ============================================================ */

function getWorkspaceReplacements(
	context: ActivityContext,
): Replacement[] {
	const { editor, config, fileIcon } = context;

	if (!editor) return [];

	const document = editor.document;
	const folder = workspace.getWorkspaceFolder(document.uri);

	const fallback = configText(
		config,
		CONFIG_KEYS.LowerDetailsNoWorkspaceFound,
	).replace(REPLACE_KEYS.Empty, FAKE_EMPTY);

	const folderName = folder?.name ?? fallback;

	const workspaceName =
		workspace.name?.replace(
			REPLACE_KEYS.VSCodeWorkspace,
			EMPTY,
		) ?? folderName;

	const workspaceAndFolder =
		folderName === FAKE_EMPTY ||
		folderName === workspaceName
			? workspaceName
			: `${workspaceName} - ${folderName}`;

	const directory = dirname(document.fileName);

	const fullDirectory = folder
		? [
				folder.name,
				relative(folder.uri.fsPath, directory),
			]
				.filter(Boolean)
				.join(sep)
		: basename(directory);

	return [
		[REPLACE_KEYS.FileName, basename(document.fileName)],
		[REPLACE_KEYS.DirName, basename(directory)],
		[REPLACE_KEYS.FullDirName, fullDirectory],
		[REPLACE_KEYS.Workspace, workspaceName],
		[REPLACE_KEYS.WorkspaceFolder, folderName],
		[REPLACE_KEYS.WorkspaceAndFolder, workspaceAndFolder],
		[REPLACE_KEYS.LanguageLowerCase, toLower(fileIcon)],
		[REPLACE_KEYS.LanguageTitleCase, toTitle(fileIcon)],
		[REPLACE_KEYS.LanguageUpperCase, toUpper(fileIcon)],
	];
}

/* ============================================================
 * Activity Text Generation
 * ============================================================ */

async function details(
	context: ActivityContext,
	idling: CONFIG_KEYS,
	editing: CONFIG_KEYS,
	debugging: CONFIG_KEYS,
): Promise<string> {
	const {
		editor,
		config,
		repository,
		isDebugging,
		appName,
	} = context;

	const selectedKey = editor
		? isDebugging
			? debugging
			: editing
		: idling;

	let raw = configText(config, selectedKey);

	raw = replaceTokens(raw, [
		[REPLACE_KEYS.Empty, FAKE_EMPTY],
		[REPLACE_KEYS.AppName, appName],
	]);

	if (!editor) {
		return normaliseText(raw);
	}

	try {
		raw = await fileDetails(
			raw,
			editor.document,
			editor.selection,
			repository,
		);

		raw = replaceTokens(
			raw,
			getWorkspaceReplacements(context),
		);
	} catch (error) {
		log(
			LogLevel.Error,
			`Failed to generate activity details: ${String(error)}`,
		);
	}

	return normaliseText(raw);
}

/* ============================================================
 * Editor Detection
 * ============================================================ */

function getEditorImage(
	appName: string,
	isDebugging: boolean,
): string {
	if (isDebugging) return DEBUG_IMAGE_KEY;

	const name = appName.toLowerCase();

	if (name.includes('cursor')) {
		return CURSOR_IMAGE_KEY;
	}

	if (name.includes('insiders')) {
		return VSCODE_INSIDERS_IMAGE_KEY;
	}

	return VSCODE_IMAGE_KEY;
}

function getLanguageImageText(
	context: ActivityContext,
): string {
	const { config, fileIcon } = context;

	return normaliseText(
		replaceTokens(
			configText(config, CONFIG_KEYS.LargeImage),
			[
				[
					REPLACE_KEYS.LanguageLowerCase,
					toLower(fileIcon),
				],
				[
					REPLACE_KEYS.LanguageTitleCase,
					toTitle(fileIcon),
				],
				[
					REPLACE_KEYS.LanguageUpperCase,
					toUpper(fileIcon),
				],
			],
		),
	);
}

/* ============================================================
 * Main Activity Engine
 * ============================================================ */

export async function activity(
	previous: ActivityPayload = {},
): Promise<ActivityPayload> {
	const config = getConfig();
	const editor = window.activeTextEditor;
	const appName = env.appName;
	const isDebugging = Boolean(debug.activeDebugSession);

	const repository = await resolveRepository(editor);

	let fileIcon: string = IDLE_IMAGE_KEY;

	if (editor) {
		try {
			fileIcon = resolveFileIcon(editor.document);
		} catch (error) {
			log(
				LogLevel.Error,
				`Failed to resolve file icon: ${String(error)}`,
			);
		}
	}

	const context: ActivityContext = {
		editor,
		repository,
		config,
		appName,
		isDebugging,
		fileIcon,
	};

	const editorImageKey = getEditorImage(
		appName,
		isDebugging,
	);

	const editorImageText = normaliseText(
		configText(config, CONFIG_KEYS.SmallImage)
			.replace(REPLACE_KEYS.AppName, appName),
	);

	const primaryImageKey = editor
		? fileIcon
		: IDLE_IMAGE_KEY;

	const primaryImageText = editor
		? getLanguageImageText(context)
		: normaliseText(
				configText(
					config,
					CONFIG_KEYS.LargeImageIdling,
				),
			);

	const swapImages =
		config[CONFIG_KEYS.SwapBigAndSmallImage];

	const [primaryDetails, secondaryDetails] =
		await Promise.all([
			config[CONFIG_KEYS.RemoveDetails]
				? Promise.resolve(undefined)
				: details(
						context,
						CONFIG_KEYS.DetailsIdling,
						CONFIG_KEYS.DetailsEditing,
						CONFIG_KEYS.DetailsDebugging,
					),

			config[CONFIG_KEYS.RemoveLowerDetails] || !editor
				? Promise.resolve(undefined)
				: details(
						context,
						CONFIG_KEYS.LowerDetailsIdling,
						CONFIG_KEYS.LowerDetailsEditing,
						CONFIG_KEYS.LowerDetailsDebugging,
					),
		]);

	const payload: ActivityPayload = {
		type: 0,

		details: primaryDetails,
		state: secondaryDetails,

		startTimestamp:
			config[CONFIG_KEYS.RemoveTimestamp]
				? undefined
				: previous.startTimestamp ?? Date.now(),

		largeImageKey: swapImages
			? editorImageKey
			: primaryImageKey,

		largeImageText: swapImages
			? editorImageText
			: primaryImageText,

		smallImageKey: swapImages
			? primaryImageKey
			: editorImageKey,

		smallImageText: swapImages
			? primaryImageText
			: editorImageText,
	};

	if (!config[CONFIG_KEYS.RemoveRemoteRepository]) {
		const repositoryUrl = getRepositoryRemote(repository);

		if (repositoryUrl && repositoryUrl.length <= 512) {
			payload.buttons = [
				{
					label: 'View Repository',
					url: repositoryUrl,
				},
			];
		}
	}

	if (editor) {
		log(
			LogLevel.Trace,
			`Activity updated | Editor: ${appName} | Language: ${editor.document.languageId} | Debugging: ${isDebugging}`,
		);
	}

	return payload;
}
