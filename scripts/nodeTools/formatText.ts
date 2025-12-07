/**
 * Example Node.js Tool: Format Text
 */

export default async function formatText(input: { text: string; format?: string }) {
    const { text, format = 'upper' } = input;

    if (!text) {
        throw new Error('Text input is required');
    }

    switch (format.toLowerCase()) {
        case 'upper':
            return { result: text.toUpperCase() };
        case 'lower':
            return { result: text.toLowerCase() };
        case 'title':
            return {
                result: text.replace(/\w\S*/g, (txt) => {
                    return txt.charAt(0).toUpperCase() + txt.substr(1).toLowerCase();
                }),
            };
        default:
            return { result: text };
    }
}
