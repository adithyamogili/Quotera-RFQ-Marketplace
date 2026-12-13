\# Quotera — RFQ Marketplace



A full-stack B2B marketplace that connects buyers and suppliers through a simple Request for Quotation (RFQ) and quotation management workflow.



\*\*\[Live Demo](https://quotera-rfq-marketplace.vercel.app)\*\* | \*\*\[GitHub Repository](https://github.com/adithyamogili/Quotera-RFQ-Marketplace)\*\*



\## Screenshots



\### Landing Page

!\[Quotera Landing Page](docs/screenshots/landing-page.webp)



\### Buyer Dashboard

!\[Buyer Dashboard](docs/screenshots/buyer-dashboard.webp)



\### Supplier Marketplace

!\[Supplier Marketplace](docs/screenshots/supplier-marketplace.webp)



\### Supplier Quotations

!\[Supplier Quotations](docs/screenshots/quotations.webp)



\## Features



\- Separate Buyer and Supplier accounts.

\- JWT-based authentication.

\- Buyers can create, view and edit RFQs.

\- Suppliers can browse available RFQs.

\- Suppliers can submit quotations with pricing and delivery details.

\- Buyers can review supplier quotations.

\- Role-based access control for protected operations.



\## Tech Stack



\- \*\*Frontend:\*\* Next.js, React, TypeScript, Tailwind CSS

\- \*\*Backend:\*\* Node.js, Express.js

\- \*\*Database:\*\* PostgreSQL (Neon)

\- \*\*ORM:\*\* Prisma

\- \*\*Authentication:\*\* JWT, bcrypt

\- \*\*Deployment:\*\* Vercel, Render



\## Run Locally



\### 1. Clone the repository



```bash

git clone https://github.com/adithyamogili/Quotera-RFQ-Marketplace.git

cd Quotera-RFQ-Marketplace

```



\### 2. Start the backend



```bash

cd backend

npm install

```



Create a `.env` file inside the backend folder:



```env

PORT=5000

NODE\_ENV=development

DATABASE\_URL=your\_postgresql\_connection\_string

JWT\_SECRET=your\_secret\_key

```



Generate Prisma Client:



```bash

npx prisma validate

npx prisma generate

```



Start the backend:



```bash

node server.js

```



\### 3. Start the frontend



Open another terminal:



```bash

cd frontend

npm install

```



Create `.env.local` inside the frontend folder:



```env

NEXT\_PUBLIC\_API\_URL=http://localhost:5000

```



Start the frontend:



```bash

npm run dev

```



Open \*\*http://localhost:3000\*\*.



\## Author



\*\*Adithya Mogili\*\*



\[GitHub](https://github.com/adithyamogili)

