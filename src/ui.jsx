import React from 'react'
// Shared page header: Arabic title first, English name as a quiet subtitle, optional one-line purpose.
export const PageHead = ({ ar, en, children }) => <div className="pagehead"><h1>{ar}</h1>{en && <span className="en" lang="en">{en}</span>}{children && <p>{children}</p>}</div>
// Horizontal progress bar with a text value (never color-only: the number is always printed).
export const Bar = ({ v, label, min }) => <div className="bar" role="img" aria-label={`${label}: ${v ?? 'لم تُجرَّ'}`}>
  <span className="bar-l">{label}</span><span className="bar-t"><i style={{ width: (v ?? 0) + '%' }} className={v == null ? '' : min != null && v < min ? 'low' : 'fill'} />{min != null && <u style={{ insetInlineStart: min + '%' }} />}</span><b>{v == null ? '—' : v + '%'}</b></div>
export const NotFound = () => <><PageHead ar="الصفحة غير موجودة" en="404" /><div className="card soon"><p>الرابط غير صحيح. ارجع إلى <a href="#/">لوحة التحكم</a> أو <a href="#/map">خريطة التعلم</a>.</p></div></>
