# Google Apps Script setup

1. Open your spreadsheet:
   https://docs.google.com/spreadsheets/d/1sxIdpxw6x0I0Ja3PC6jA_NZsNB89UWxLqPzpP913AG4/edit?usp=sharing
2. Go to `Extensions -> Apps Script`.
3. Replace `Code.gs` content with `google-apps-script/Code.gs` from this project.
4. Deploy as Web App:
   - `Deploy -> New deployment`
   - Type: `Web app`
   - Execute as: `Me`
   - Who has access: `Anyone`
5. Copy the generated URL (`https://script.google.com/macros/s/.../exec`).
6. Put that URL in `.env`:
   - `VITE_ORDERS_ENDPOINT=<YOUR_WEB_APP_URL>`
7. Restart dev server.
