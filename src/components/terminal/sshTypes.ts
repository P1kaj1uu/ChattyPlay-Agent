export type SshCredentials = {
  host: string; port: number; username: string;
  auth: 'password' | 'privateKey'; password?: string; privateKey?: string; passphrase?: string;
};
