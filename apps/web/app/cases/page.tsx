import Link from "next/link";
import { searchCases } from "../../lib/api";

export const dynamic = "force-dynamic";

type SearchParams = Promise<{
  nationalId?: string;
  caseNumber?: string;
  status?: string;
}>;

export default async function CasesPage({
  searchParams,
}: {
  searchParams: SearchParams;
}) {
  const params = await searchParams;
  const hasQuery = Boolean(params.nationalId || params.caseNumber || params.status);

  let result: Awaited<ReturnType<typeof searchCases>> | null = null;
  let error: string | null = null;
  if (hasQuery) {
    try {
      result = await searchCases({
        nationalId: params.nationalId,
        caseNumber: params.caseNumber,
        status: params.status as never,
      });
    } catch (e) {
      error = (e as Error).message;
    }
  }

  return (
    <>
      <div className="card">
        <h2>البحث عن القضايا</h2>
        <form className="search" method="get">
          <input
            name="caseNumber"
            placeholder="رقم القضية (مثال 1445/0001)"
            defaultValue={params.caseNumber ?? ""}
          />
          <input
            name="nationalId"
            placeholder="رقم الهوية"
            defaultValue={params.nationalId ?? ""}
          />
          <select name="status" defaultValue={params.status ?? ""}>
            <option value="">كل الحالات</option>
            <option value="open">مفتوحة</option>
            <option value="in_review">قيد الدراسة</option>
            <option value="scheduled">جلسة مجدولة</option>
            <option value="ruled">صدر فيها حكم</option>
            <option value="closed">مغلقة</option>
            <option value="cancelled">ملغاة</option>
          </select>
          <button type="submit">بحث</button>
        </form>
      </div>

      {error && <div className="error">{error}</div>}

      {result && (
        <div className="card">
          <p>
            عدد النتائج: <strong>{result.total}</strong>
          </p>
          {result.items.length === 0 ? (
            <p>لا توجد نتائج مطابقة.</p>
          ) : (
            <table>
              <thead>
                <tr>
                  <th>رقم القضية</th>
                  <th>الموضوع</th>
                  <th>المحكمة</th>
                  <th>الحالة</th>
                  <th></th>
                </tr>
              </thead>
              <tbody>
                {result.items.map((c) => (
                  <tr key={c.id}>
                    <td>{c.caseNumber}</td>
                    <td>{c.subject}</td>
                    <td>{c.courtName}</td>
                    <td>
                      <span className="badge">{c.status}</span>
                    </td>
                    <td>
                      <Link href={`/cases/${encodeURIComponent(c.id)}`}>
                        التفاصيل
                      </Link>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      )}
    </>
  );
}
