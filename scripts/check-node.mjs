const [major] = process.versions.node.split(".").map(Number);

if (major !== 22) {
  console.error(
    [
      `Card Match requires Node 22; the active version is v${process.versions.node}.`,
      "Use the version declared in .nvmrc, then rerun the command.",
      "",
      "Examples:",
      "  nvm install 22 && nvm use",
      "  fnm use",
      '  export PATH="/opt/homebrew/opt/node@22/bin:$PATH"',
    ].join("\n"),
  );
  process.exit(1);
}
