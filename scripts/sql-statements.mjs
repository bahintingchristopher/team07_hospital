export function splitSqlStatements(contents) {
  const statements = [];
  let start = 0;
  let index = 0;
  let state = "normal";
  let blockCommentDepth = 0;
  let dollarQuote = "";

  while (index < contents.length) {
    const character = contents[index];
    const nextCharacter = contents[index + 1];

    if (state === "single-quoted") {
      if (character === "'" && nextCharacter === "'") {
        index += 2;
        continue;
      }
      if (character === "'") state = "normal";
      index += 1;
      continue;
    }

    if (state === "double-quoted") {
      if (character === '"' && nextCharacter === '"') {
        index += 2;
        continue;
      }
      if (character === '"') state = "normal";
      index += 1;
      continue;
    }

    if (state === "line-comment") {
      if (character === "\n") state = "normal";
      index += 1;
      continue;
    }

    if (state === "block-comment") {
      if (character === "/" && nextCharacter === "*") {
        blockCommentDepth += 1;
        index += 2;
        continue;
      }
      if (character === "*" && nextCharacter === "/") {
        blockCommentDepth -= 1;
        index += 2;
        if (blockCommentDepth === 0) state = "normal";
        continue;
      }
      index += 1;
      continue;
    }

    if (state === "dollar-quoted") {
      if (contents.startsWith(dollarQuote, index)) {
        index += dollarQuote.length;
        state = "normal";
        continue;
      }
      index += 1;
      continue;
    }

    if (character === "'") {
      state = "single-quoted";
      index += 1;
      continue;
    }
    if (character === '"') {
      state = "double-quoted";
      index += 1;
      continue;
    }
    if (character === "-" && nextCharacter === "-") {
      state = "line-comment";
      index += 2;
      continue;
    }
    if (character === "/" && nextCharacter === "*") {
      state = "block-comment";
      blockCommentDepth = 1;
      index += 2;
      continue;
    }
    if (character === "$") {
      const delimiter = contents
        .slice(index)
        .match(/^\$(?:[a-zA-Z_][a-zA-Z0-9_]*)?\$/)?.[0];
      if (delimiter) {
        dollarQuote = delimiter;
        state = "dollar-quoted";
        index += delimiter.length;
        continue;
      }
    }
    if (character === ";") {
      const statement = contents.slice(start, index).trim();
      if (statement) statements.push(statement);
      start = index + 1;
    }

    index += 1;
  }

  const finalStatement = contents.slice(start).trim();
  if (finalStatement) statements.push(finalStatement);

  return statements;
}
