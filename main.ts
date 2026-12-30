const fs = require("node:fs");

// Reverse lines at the byte level: no UTF-8 decoding, so BOMs, carriage
// returns and every other byte of a line survive exactly. One scan collects
// line start offsets, then lines are copied once into a single output
// buffer in reverse order -- linear work even for 1,000,000 lines.
function reverseLines(input) {
  const length = input.length;
  if (length === 0) return input;

  const starts = [0];
  let at = input.indexOf(10);
  while (at !== -1) {
    if (at + 1 < length) starts.push(at + 1);
    at = input.indexOf(10, at + 1);
  }

  const endsWithNewline = input[length - 1] === 10;
  const output = Buffer.allocUnsafe(endsWithNewline ? length : length + 1);
  let written = 0;
  for (let i = starts.length - 1; i >= 0; i--) {
    const start = starts[i];
    const end =
      i + 1 < starts.length
        ? starts[i + 1] - 1
        : endsWithNewline
          ? length - 1
          : length;
    input.copy(output, written, start, end);
    written += end - start;
    output[written++] = 10;
  }
  return output;
}

function main() {
  const arg = process.argv[2];
  if (arg) {
    // Brief mode: input path as first argument, answer on stdout.
    fs.writeSync(1, reverseLines(fs.readFileSync(arg)));
    return;
  }
  // Grader mode: no argument; read the only <id>.in file in the input
  // directory and write <id>.out in the output directory, synchronously
  // so the answer is complete at exit. The sandbox mounts those at
  // /input and /output; local grading names them by environment instead.
  const inputDir = process.env.MAKEFUN_INPUT_DIR || "/input";
  const outputDir = process.env.MAKEFUN_OUTPUT_DIR || "/output";
  const name = fs.readdirSync(inputDir).find((entry) => entry.endsWith(".in"));
  const id = name.slice(0, -3);
  fs.mkdirSync(outputDir, { recursive: true });
  fs.writeFileSync(
    outputDir + "/" + id + ".out",
    reverseLines(fs.readFileSync(inputDir + "/" + name)),
  );
}

main();
