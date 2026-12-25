# MergeFlow

## Authentication

MergeFlow opens directly in guest mode. Guests can generate up to 3 pages using the first template page and the first 3 CSV records. Users can sign in with Cognito managed login or Google to generate the full batch, up to 1,000 records, including all template pages. The PDF API verifies access tokens before granting full batch access.

Copy `.env.example` to `.env.local` and replace the values with your Cognito user pool ID, public app client ID and Cognito domain. The domain must contain only the hostname, without `https://` or a trailing slash. Use the exact callback URL for your local port.

In the Cognito app client settings, enable the Cognito user pool and Google identity providers, the authorization code grant, and the `openid`, `email` and `profile` scopes. Add the same URL to the allowed callback and sign-out URLs. Use an app client without a client secret.

For Amplify Hosting, set all four variables in the app's environment settings before rebuilding. Set `NEXT_PUBLIC_AUTH_REDIRECT_URL` to the deployed HTTPS origin with a trailing slash and add it to the Cognito app client's allowed URLs. Google must already be configured as an identity provider in that user pool.

The included `amplify.yml` runs `scripts/prepare-amplify-env.mjs` before the Next.js build. It writes the four public authentication settings to `.env.production` and rejects an invalid managed login hostname. Commit these files and deploy the branch containing them. Set the variables in the Amplify environment used by that branch.

The interface uses shadcn/ui components and Tailwind CSS. Component source lives in `src/components/ui`, and theme tokens live in `src/app/globals.css`. The shadcn configuration is in `components.json`.

## Private document storage

After a signed-in user generates a PDF, the browser saves the CSV, template and generated PDF to S3 under a unique batch folder in `private/<identity-id>/`. Guests do not upload files to S3. The PDF download still works if storage is unavailable; the workspace reports the storage failure. My Documents is currently an empty page.

### AWS setup

1. Create an S3 bucket in your preferred region. Keep Block Public Access enabled and use default encryption.
2. Create a Cognito **Identity Pool** in the Cognito console. Add your existing Cognito **User Pool** and app client as an authentication provider. Disable unauthenticated access. Assign an authenticated IAM role whose trust policy restricts the identity pool to authenticated identities.
3. Attach the following permissions policy to that authenticated role, replacing `YOUR_BUCKET` with the bucket name. The identity variable is resolved by IAM; keep it as written. Do not attach this policy to a guest role.

```json
{
  "Version": "2012-10-17",
  "Statement": [{
    "Effect": "Allow",
    "Action": ["s3:PutObject", "s3:AbortMultipartUpload", "s3:ListMultipartUploadParts"],
    "Resource": "arn:aws:s3:::YOUR_BUCKET/private/${cognito-identity.amazonaws.com:sub}/*"
  }]
}
```

4. In the bucket's Permissions > Cross-origin resource sharing (CORS), allow the deployed origin. For local development, include localhost as shown; replace the production origin with your actual domain.

```json
[
  {
    "AllowedOrigins": ["https://mergeflow.amplify.app", "http://localhost:3000"],
    "AllowedMethods": ["PUT", "POST", "GET", "HEAD"],
    "AllowedHeaders": ["*"],
    "ExposeHeaders": ["ETag"],
    "MaxAgeSeconds": 3000
  }
]
```

5. Add these variables to `.env.local` and to the Amplify Hosting environment for the deployed branch, then rebuild:

```dotenv
NEXT_PUBLIC_COGNITO_IDENTITY_POOL_ID=us-east-1:YOUR_IDENTITY_POOL_UUID
NEXT_PUBLIC_DOCUMENTS_BUCKET=YOUR_BUCKET
NEXT_PUBLIC_DOCUMENTS_BUCKET_REGION=us-east-1
```

The identity pool ID is distinct from the user pool ID. The bucket region must match the bucket. These values are public identifiers; never add AWS access keys to the app. If storage variables are omitted, generation still works and signed-in users see a storage warning. A partially configured deployment fails during the build.

AWS references: [Connect existing resources](https://docs.amplify.aws/nextjs/frontend/connect-to-existing-resources/), [Cognito S3 permissions](https://docs.aws.amazon.com/IAM/latest/UserGuide/reference_policies_examples_s3_cognito-bucket.html), [S3 CORS](https://docs.aws.amazon.com/AmazonS3/latest/userguide/ManageCorsUsing.html).

A Next.js App Router workspace for generating personalized documents from a CSV and a PDF template. Each CSV record receives a copy of the template. The result downloads as one combined PDF.

## Getting started

Install Node.js 20.9 or later, then run the following commands in this folder.

```bash
npm install
npm run dev
```

Open http://localhost:3000 and select **Try the sample files** to load the included CSV and PDF into the workspace without browsing for uploads. The sample files are served from `public/examples/`. The example PDF can be recreated with `node scripts/create-example.mjs`.

## Field placement

Drag CSV columns onto the first template page, or use the add button beside each column. Move placed boxes by dragging them and resize them with the bottom-right handle. Select a box to edit its X, Y, width, height and font size in the sidebar. Measurements are in PDF points, with X and Y measured from the bottom-left of the page. The preview uses the first CSV record. Text wraps to the box width and is limited by its height. All template pages are copied for each record. The preview currently displays the page without its rotation setting.

## Structure

- `src/app` contains the page composition, layout, styles and HTTP route.
- `src/features/document-workspace` manages uploads, generation requests and downloads.
- `src/features/field-editor` contains the PDF preview, field controls and layout interaction hooks.
- `src/features/document-generation` validates generation requests and renders PDFs.
- `src/components/ui` contains the shadcn/ui primitives.
- `src/lib/csv.ts` parses and validates CSV records.
- `src/lib/types.ts` defines shared data types.
- `public/examples` contains the sample CSV and PDF served by the app.
- `scripts` contains the example template generator.

Each field has a text font selector with Helvetica, Times Roman and Courier variants, plus the embedded Noto Sans Arabic font. Select Noto Sans Arabic for Arabic text. The selected font is used in the preview and PDF output.

## Libraries

Next.js, React and TypeScript provide the application foundation. Papa Parse handles CSV, pdf-lib writes PDFs, Zod validates request data, and Lucide supplies icons. ExcelJS and docx are installed for future Excel input and Word document generation. Their application flows are not implemented yet.

## Current limits

The API accepts up to 1,000 records, 5 MB of CSV and 15 MB of PDF per request. The multipart request is limited to 20.256 MB before parsing. Standard PDF fonts support WinAnsi characters. Noto Sans Arabic is bundled under the SIL Open Font License in `public/fonts`. Other scripts may require additional fonts. Text placement is manual and long values can be truncated to fit. The template must be an unencrypted PDF supported by pdf-lib. The generation API processes files in memory; signed-in browsers save batches to S3 when storage is configured.

For production, configure request limits at the reverse proxy, rate limiting and a background job queue for large batches. Hosting platforms may impose lower request limits than the application.

## Checks

```bash
npm run typecheck
npm run lint
npm run build
```
