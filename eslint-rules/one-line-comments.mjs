const ONE_LINE = {
  meta: {
    type: 'suggestion',
    docs: {
      description:
        'Keep each comment to one line: no block comment over several lines, no run of own-line `//` comments; Copybara markers do not count'
    },
    schema: [],
    messages: {
      multiLine:
        'A code comment is one line that states a fact the code does not show; decisions go in the PR body'
    }
  },

  create(context) {
    const { sourceCode } = context;

    const ownLine = (comment) =>
      sourceCode.lines[comment.loc.start.line - 1]
        .slice(0, comment.loc.start.column)
        .trim() === '';

    const marker = (comment) => comment.value.trim().startsWith('copybara:');

    const report = (first, last) =>
      context.report({
        loc: { start: first.loc.start, end: last.loc.end },
        messageId: 'multiLine'
      });

    return {
      Program() {
        let run = [];

        const closeRun = () => {
          if (run.length > 1) {
            report(run[0], run[run.length - 1]);
          }
          run = [];
        };

        for (const comment of sourceCode.getAllComments()) {
          if (comment.type === 'Block') {
            closeRun();
            if (comment.loc.end.line > comment.loc.start.line) {
              report(comment, comment);
            }
            continue;
          }

          if (
            comment.type !== 'Line' ||
            !ownLine(comment) ||
            marker(comment)
          ) {
            closeRun();
            continue;
          }

          const previous = run[run.length - 1];
          if (
            previous &&
            comment.loc.start.line !== previous.loc.start.line + 1
          ) {
            closeRun();
          }
          run.push(comment);
        }

        closeRun();
      }
    };
  }
};

export default {
  meta: { name: 'local' },
  rules: { 'one-line-comments': ONE_LINE }
};
