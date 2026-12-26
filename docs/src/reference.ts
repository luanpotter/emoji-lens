import {
	Application,
	ReflectionKind,
	type Comment,
	type CommentDisplayPart,
	type DeclarationReflection,
	type ParameterReflection,
	type SignatureReflection,
} from 'typedoc';

/**
 * Writes the API reference as Markdown, from the types and comments of the library.
 *
 * TypeDoc can't use TypeScript 7 yet (https://github.com/TypeStrong/typedoc/issues/3098), so the package.json of the
 * docs has TypeScript 6, only for this.
 */
export const writeReference = async (): Promise<string> => {
	const app = await Application.bootstrap({
		entryPoints: ['../src/index.ts'],
		tsconfig: '../tsconfig.build.json',
		sort: ['kind', 'source-order'],
		kindSortOrder: ['Class', 'Variable', 'Interface', 'TypeAlias', 'Constructor', 'Property', 'Accessor', 'Method'],
	});
	const project = await app.convert();
	if (project) {
		app.validate(project);
	}
	// e.g. a {@link} to something that doesn't exist
	if (!project || app.logger.hasErrors() || app.logger.hasWarnings()) {
		throw new Error('TypeDoc found problems in the library, listed above');
	}
	return (project.children ?? []).map(writeExport).join('\n\n');
};

const writeExport = (item: DeclarationReflection): string => {
	const members = membersOf(item).filter(({ kind }) => kind !== ReflectionKind.Constructor);
	return [
		`## ${item.name}`,
		writeCode(signatureOfExport(item)),
		writeComment(item.comment),
		...members.map(member => writeMember(item, member)),
	].join('\n\n');
};

const writeMember = (parent: DeclarationReflection, member: DeclarationReflection): string => {
	const comment = member.comment ?? member.getSignature?.comment ?? member.signatures?.[0]?.comment;
	return [`### ${parent.name}.${member.name}`, writeCode(signatureOf(member)), writeComment(comment)].join('\n\n');
};

/** The members of a class or interface, or of an object such as `EmojiUtils`. */
const membersOf = ({ children, type }: DeclarationReflection): DeclarationReflection[] =>
	children ?? (type?.type === 'reflection' ? type.declaration.children : undefined) ?? [];

const signatureOfExport = (item: DeclarationReflection): string => {
	switch (item.kind) {
		case ReflectionKind.Class: {
			const constructor = membersOf(item).find(({ kind }) => kind === ReflectionKind.Constructor);
			return `new ${item.name}(${writeParameters(constructor?.signatures?.[0])})`;
		}
		case ReflectionKind.TypeAlias:
			return `type ${item.name} = ${item.type}`;
		default:
			// its members have their own
			return '';
	}
};

const signatureOf = ({ name, flags, type, signatures, getSignature }: DeclarationReflection): string => {
	const [method] = signatures ?? (type?.type === 'reflection' ? type.declaration.signatures : undefined) ?? [];
	if (method) {
		return `${name}(${writeParameters(method)}): ${method.type}`;
	}
	if (getSignature) {
		return `readonly ${name}: ${getSignature.type}`;
	}
	return `${name}${flags.isOptional ? '?' : ''}: ${type}`;
};

const writeParameters = (signature?: SignatureReflection): string =>
	(signature?.parameters ?? []).map(writeParameter).join(', ');

const writeParameter = ({ name, flags, type, defaultValue }: ParameterReflection): string => {
	const isOptional = flags.isOptional || defaultValue !== undefined;
	// TypeDoc's name for parameters that are destructured right away
	return `${name === '__namedParameters' ? 'options' : name}${isOptional ? '?' : ''}: ${type}`;
};

const writeCode = (code: string): string => (code ? `\`\`\`ts\n${code}\n\`\`\`` : '');

const writeComment = (comment?: Comment): string =>
	[comment?.summary ?? [], ...(comment?.blockTags ?? []).map(({ content }) => content)]
		.map(parts => parts.map(writePart).join(''))
		.join('\n\n');

const writePart = (part: CommentDisplayPart): string =>
	part.kind === 'inline-tag' ? `[\`${part.text}\`](#${part.text.replaceAll('.', '').toLowerCase()})` : part.text;
