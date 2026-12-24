export function createReport() {
  const problems = [];
  return {
    add: (file, sentence) => problems.push(`${file}: ${sentence}`),
    finish(success) {
      if (problems.length === 0) {
        console.log(success);
        return;
      }
      console.error(problems.join('\n'));
      console.error(`\n${problems.length} ${problems.length === 1 ? 'problem' : 'problems'} found.`);
      process.exitCode = 1;
    },
  };
}
