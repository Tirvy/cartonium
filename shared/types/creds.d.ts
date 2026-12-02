// The optional bots load a service-account key from `creds.json` (gitignored).
// Declare the module so the project typechecks when the file is absent.
declare module '*/creds.json' {
  const value: Record<string, unknown>;
  export default value;
}
