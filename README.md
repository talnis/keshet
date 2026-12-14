# keshet — ויתור סודיות רפואי

טופס ווב בעברית (RTL) שממלא את תבנית ה‑PDF הסרוקה של **טופס בקשת מידע רפואי וויתור סודיות** עבור **מרכז יום צהלון**, ומוריד קובץ להדפסה וחתימה ידנית.

## מה ננעל במוצר

- חתימות ב‑PDF נשארות **ריקות** (חתימה ידנית אחרי הדפסה)
- אין שדות חובה
- שם הקובץ: `{שם פרטי} {שם משפחה}.pdf`
- מרכז יום צהלון קבוע בתבנית
- כל בלוקי חסוי / עד / ייפוי כוח מוצגים תמיד
- טופס מרווח בממשק (לא צפוף כמו בשורות ה‑PDF)

## הרצה מקומית (בלי Vercel / בלי host בענן)

צריך רק [Node.js](https://nodejs.org/) מותקן במחשב (LTS).

```bash
git clone https://github.com/talnis/keshet.git
cd keshet
npm install
npm run local
```

נפתח שרת קטן מקומי ב־[http://localhost:3000](http://localhost:3000).  
הכל רץ אצלך במחשב — אין תלות ב־Vercel. ה‑PDF עדיין נוצר בדפדפן ונשמר לקובץ מקומי.

### פיתוח יומיומי

```bash
npm run dev
```

### למה לא פשוט לפתוח קובץ HTML בלחיצה כפולה?

הדפדפן חוסם טעינת גופנים/תבנית PDF מ־`file://`. לכן צריך את הפקודה `npm run local` (או `npm run dev`) פעם אחת — זה host מקומי בלבד, לא בענן.

## קישור פשוט לעמותה (בלי להתקין כלום)

אם Vercel חסום — השתמשו ב־**GitHub Pages**:

**https://talnis.github.io/keshet/**

רק לפתוח את הקישור בדפדפן. אין Node, אין התקנות.

(כל push ל־`main` מפרסם גם לשם אוטומטית.)

### חלופות נוספות

1. **העלאה לאתר של העמותה** — תוכן `out/` אחרי `GITHUB_PAGES=0 npm run build`
2. **Cloudflare Pages / Netlify** — אם גם GitHub Pages חסום
3. **חבילה אופליין** — `npm run pack:offline` (רק אם ממש חייבים בלי אינטרנט; דורש Python או Node במחשב)

## GitHub

ריפו: [`talnis/keshet`](https://github.com/talnis/keshet).

## פריסה ל‑Vercel (אופציונלי)

1. היכנסו ל־[vercel.com/new](https://vercel.com/new)
2. Import את הריפו `talnis/keshet`
3. Framework: Next.js — ללא משתני סביבה
4. Deploy

הפרויקט מיוצא כאתר סטטי (`output: "export"`), כך שגם Vercel וגם `npm run local` עובדים.

## הערות טכניות

- ה‑PDF מבוסס על **התבנית המקורית** (`public/templates/medical-waiver.pdf`) — אותו מבנה
- רווח נוסף רק מעל שורות המילוי בחלק א׳ ובשורת החריגים (כדי שאפשר להכניס טקסט)
- גופנים: Noto Sans Hebrew + Noto Sans (ספרות ופיסוק), בלי היפוך כפול
- אין שמירת נתונים רפואיים בשרת — יצירה והורדה בדפדפן
