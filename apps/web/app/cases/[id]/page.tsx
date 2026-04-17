import { notFound } from "next/navigation";
import Link from "next/link";
import { getCase } from "../../../lib/api";

export const dynamic = "force-dynamic";

type Params = Promise<{ id: string }>;

export default async function CaseDetailPage({ params }: { params: Params }) {
  const { id } = await params;
  let detail;
  try {
    detail = await getCase(id);
  } catch (e) {
    if ((e as Error).message === "غير موجود") notFound();
    throw e;
  }

  return (
    <>
      <p>
        <Link href="/cases">&rarr; عودة للنتائج</Link>
      </p>
      <div className="card">
        <h2>قضية رقم {detail.caseNumber}</h2>
        <p>
          <strong>الموضوع:</strong> {detail.subject}
        </p>
        <p>
          <strong>المحكمة:</strong> {detail.courtName}
        </p>
        <p>
          <strong>الحالة:</strong> <span className="badge">{detail.status}</span>
        </p>
        <p>
          <strong>تاريخ التقديم:</strong>{" "}
          {new Date(detail.filedAt).toLocaleDateString("ar-SA")}
        </p>
        {detail.rulingSummary && (
          <p>
            <strong>ملخص الحكم:</strong> {detail.rulingSummary}
          </p>
        )}
      </div>

      <div className="card">
        <h3>الأطراف</h3>
        <table>
          <thead>
            <tr>
              <th>الاسم</th>
              <th>الهوية</th>
              <th>الدور</th>
            </tr>
          </thead>
          <tbody>
            {detail.parties.map((p) => (
              <tr key={p.nationalId + p.role}>
                <td>{p.name}</td>
                <td>{p.nationalId}</td>
                <td>{p.role}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <div className="card">
        <h3>الجلسات</h3>
        {detail.hearings.length === 0 ? (
          <p>لا توجد جلسات مسجلة.</p>
        ) : (
          <table>
            <thead>
              <tr>
                <th>التاريخ</th>
                <th>المحكمة</th>
                <th>القاعة</th>
              </tr>
            </thead>
            <tbody>
              {detail.hearings.map((h) => (
                <tr key={h.id}>
                  <td>{new Date(h.scheduledAt).toLocaleString("ar-SA")}</td>
                  <td>{h.courtName}</td>
                  <td>{h.room ?? "-"}</td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </>
  );
}
