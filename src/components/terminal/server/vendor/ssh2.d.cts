import type { SshClient } from '../sshServer';
declare const runtime: { Client: new () => SshClient };
export = runtime;
