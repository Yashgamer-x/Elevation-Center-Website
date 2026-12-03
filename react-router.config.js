export default {
  // SPA mode: `npm run build` writes plain files to build/client (index.html + assets),
  // which production serves from S3 behind CloudFront. There is no Node server in prod.
  ssr: false,
};
