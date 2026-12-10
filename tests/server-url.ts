import {readFileSync} from 'node:fs';
/** The startup message contains only a private file path, never the token. */
export function serverUrl(chunk:unknown){const line=String(chunk);const match=line.match(/Domain Memory URL file: ([^\r\n]+)/);if(!match)throw Error('missing startup URL file');return readFileSync(match[1],'utf8')}
