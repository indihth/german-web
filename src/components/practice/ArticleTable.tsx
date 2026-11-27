import type { CaseId } from "@/lib/domain";
import {
  definiteArticleForms,
  indefiniteArticleForms,
} from "@/lib/articles";
import { CASE_STYLES } from "@/lib/cases";

export function ArticleTable({ caseId }: { caseId: CaseId }) {
  const style = CASE_STYLES[caseId];

  return (
    <div className="mt-4 border-t border-white/10 pt-4">
      <table className="w-full max-w-sm text-sm">
        <thead>
          <tr className="text-muted">
            {(["m", "f", "n", "pl"] as const).map((col) => (
              <th
                key={col}
                className="pb-2 px-1 text-center font-semibold"
                scope="col"
              >
                {col}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          <ArticleRow
            forms={definiteArticleForms(caseId)}
            emphasis={style.text}
          />
          <ArticleRow forms={indefiniteArticleForms(caseId)} />
        </tbody>
      </table>
    </div>
  );
}

function ArticleRow({
  forms,
  emphasis,
}: {
  forms: ReturnType<typeof definiteArticleForms>;
  emphasis?: string;
}) {
  return (
    <tr>
      {(["m", "f", "n", "pl"] as const).map((key) => (
        <td
          key={key}
          className={`px-1 py-1 text-center font-semibold tabular-nums ${
            emphasis ? emphasis : "text-ink"
          }`}
        >
          {forms[key]}
        </td>
      ))}
    </tr>
  );
}