Render backend for Minie AI (google/flan-t5-base)
------------------------------------------------
What this contains:
- server.js : Express backend exposing POST /api/chat
- package.json

How to deploy on Render (manual ZIP upload):
1. Go to https://render.com and sign in.
2. Click New + → Web Service.
3. Choose 'Deploy from a repo' or 'Manual Deploy' and upload the ZIP you received.
4. For Manual Deploy, set Environment to 'Node'.
5. Build Command: npm install
6. Start Command: npm start
7. After creating the service, go to Service → Environment → Environment Variables and add:
   HF_TOKEN : <your huggingface token (e.g. hf_xxx)>
8. Click 'Manual Deploy' or redeploy to apply env vars.
9. Once live, copy the service URL (e.g. https://your-service.onrender.com)
   and set your Netlify frontend's BACKEND_URL to: https://your-service.onrender.com/api/chat

Notes:
- The backend reads HF_TOKEN from the environment; never embed the token in frontend code.
- Responses are trimmed to ~800 chars to work well on small phones.
- Use the /healthz endpoint to check service status.
