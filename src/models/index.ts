import mongoose from "mongoose";

// ─── User ────────────────────────────────────────────────────────────────────
const UserSchema = new mongoose.Schema({
  name:      { type: String, required: true },
  email:     { type: String, required: true, unique: true },
  password:  { type: String, required: true },
  role:      { type: String, enum: ["User", "CompanyAdmin", "PlatformAdmin"], default: "User" },
  companyId: { type: mongoose.Schema.Types.ObjectId, ref: "Company", required: false },
  avatarUrl: String,
}, { timestamps: true });

// ─── Company ─────────────────────────────────────────────────────────────────
const CompanySchema = new mongoose.Schema({
  name:         { type: String, required: true },
  description:  String,
  logoUrl:      String,
  website:      String,
  supportEmail: String,
  industry:     String,
  verified:     { type: Boolean, default: false },
}, { timestamps: true });

// ─── Product ─────────────────────────────────────────────────────────────────
const ProductSchema = new mongoose.Schema({
  name:        { type: String, required: true },
  modelNumber: { type: String, required: true, unique: true },
  category:    { type: String, required: true },
  brand:       { type: String, required: true },
  companyId:   { type: mongoose.Schema.Types.ObjectId, ref: "Company", required: true },
  description: String,
  images:      [String],
  releaseDate: Date,
  status:      { type: String, enum: ["draft", "published"], default: "draft" },
  specifications: { type: Map, of: String },
  communityStats: {
    totalIssues:   { type: Number, default: 0 },
    resolvedIssues:{ type: Number, default: 0 },
    avgHealthScore:{ type: Number, default: 100 },
  },
}, { timestamps: true });

// ─── ProductResource ─────────────────────────────────────────────────────────
const ProductResourceSchema = new mongoose.Schema({
  productId:        { type: mongoose.Schema.Types.ObjectId, ref: "Product", required: true },
  title:            String,
  type:             { type: String, enum: ["manual", "service_manual", "installation_guide", "troubleshooting_guide", "maintenance_doc", "image", "diagram", "video", "youtube", "url"], required: true },
  url:              { type: String, required: true },
  fileType:         String, // pdf, image, mp4, etc.
  processingStatus: { type: String, enum: ["pending", "processing", "done", "failed"], default: "pending" },
  extractedText:    String, // raw extracted content for AI
}, { timestamps: true });

// ─── KnowledgeExtraction ─────────────────────────────────────────────────────
const KnowledgeExtractionSchema = new mongoose.Schema({
  productId:  { type: mongoose.Schema.Types.ObjectId, ref: "Product", required: true, unique: true },
  approved:   { type: Boolean, default: false },
  components: [{ name: String, description: String, location: String }],
  commonIssues: [{ symptom: String, possibleCauses: [String], solution: String, errorCode: String }],
  maintenanceSchedule: [{ taskName: String, intervalMonths: Number, description: String }],
  spareParts: [{ name: String, partNumber: String, category: String, estimatedPrice: String }],
  safetyNotes: [String],
  repairProcedures: [{ title: String, steps: [String] }],
  warrantyInfo: String,
  rawSummary: String,
}, { timestamps: true });

// ─── ServiceBulletin ─────────────────────────────────────────────────────────
const ServiceBulletinSchema = new mongoose.Schema({
  companyId:    { type: mongoose.Schema.Types.ObjectId, ref: "Company", required: true },
  productIds:   [{ type: mongoose.Schema.Types.ObjectId, ref: "Product" }],
  title:        { type: String, required: true },
  body:         { type: String, required: true },
  severity:     { type: String, enum: ["info", "warning", "critical"], default: "info" },
  type:         { type: String, enum: ["bulletin", "recall", "update", "campaign"], default: "bulletin" },
  publishedAt:  { type: Date, default: Date.now },
}, { timestamps: true });

// ─── RepairHistory ───────────────────────────────────────────────────────────
const RepairHistorySchema = new mongoose.Schema({
  ownedProductId: { type: mongoose.Schema.Types.ObjectId, ref: "OwnedProduct", required: true },
  userId:         { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
  issue:          { type: String, required: true },
  resolution:     String,
  ratedSuccess:   { type: Boolean, default: true },
  notes:          String,
  contributedToCommunity: { type: Boolean, default: false },
}, { timestamps: true });

// ─── OwnedProduct ────────────────────────────────────────────────────────────
const OwnedProductSchema = new mongoose.Schema({
  userId:             { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
  productId:          { type: mongoose.Schema.Types.ObjectId, ref: "Product", required: true },
  purchaseDate:       Date,
  serialNumber:       String,
  warrantyExpiryDate: Date,
  registrationMethod: { type: String, enum: ["serial", "qr", "invoice", "manual"], default: "serial" },
  healthScore:        { type: Number, default: 100 },
  status:             { type: String, enum: ["active", "inactive", "disposed"], default: "active" },
}, { timestamps: true });

// ─── MaintenanceTask ─────────────────────────────────────────────────────────
const MaintenanceTaskSchema = new mongoose.Schema({
  ownedProductId: { type: mongoose.Schema.Types.ObjectId, ref: "OwnedProduct", required: true },
  taskName:       { type: String, required: true },
  dueDate:        { type: Date, required: true },
  status:         { type: String, enum: ["pending", "completed", "overdue"], default: "pending" },
  intervalMonths: Number,
  notes:          String,
}, { timestamps: true });

// ─── DiagnosticSession ───────────────────────────────────────────────────────
const DiagnosticSessionSchema = new mongoose.Schema({
  userId:         { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
  ownedProductId: { type: mongoose.Schema.Types.ObjectId, ref: "OwnedProduct", required: true },
  status:         { type: String, enum: ["active", "resolved", "pending_part"], default: "active" },
  history: [{
    role:      String,
    content:   String,
    timestamp: { type: Date, default: Date.now }
  }],
}, { timestamps: true });

// ─── SparePart ───────────────────────────────────────────────────────────────
const SparePartSchema = new mongoose.Schema({
  productId:    { type: mongoose.Schema.Types.ObjectId, ref: "Product", required: true },
  name:         { type: String, required: true },
  partNumber:   { type: String, required: true },
  category:     String,
  description:  String,
  availability: { type: Boolean, default: true },
  price:        Number,
  imageUrl:     String,
  purchaseUrl:  String,
}, { timestamps: true });

// ─── WarrantyPolicy ──────────────────────────────────────────────────────────
const WarrantyPolicySchema = new mongoose.Schema({
  productId:       { type: mongoose.Schema.Types.ObjectId, ref: "Product", required: true },
  durationMonths:  { type: Number, required: true },
  coverageDetails: String,
}, { timestamps: true });

// ─── Recall ──────────────────────────────────────────────────────────────────
const RecallSchema = new mongoose.Schema({
  productId:   { type: mongoose.Schema.Types.ObjectId, ref: "Product", required: true },
  title:       { type: String, required: true },
  description: { type: String, required: true },
  publishDate: { type: Date, default: Date.now },
  severity:    { type: String, enum: ["low", "medium", "high"], default: "medium" },
}, { timestamps: true });

// ─── Notification ────────────────────────────────────────────────────────────
const NotificationSchema = new mongoose.Schema({
  userId:  { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
  title:   { type: String, required: true },
  message: { type: String, required: true },
  type:    { type: String, enum: ["info", "warning", "recall", "maintenance", "warranty"], default: "info" },
  read:    { type: Boolean, default: false },
  link:    String,
}, { timestamps: true });

// ─── CommunityFix ────────────────────────────────────────────────────────────
const CommunityFixSchema = new mongoose.Schema({
  productId:      { type: mongoose.Schema.Types.ObjectId, ref: "Product", required: true },
  issue:          { type: String, required: true },
  rootCause:      { type: String, required: true },
  successfulFix:  { type: String, required: true },
  upvotes:        { type: Number, default: 0 },
  anonymous:      { type: Boolean, default: true },
}, { timestamps: true });

// ─── SupportVideo ────────────────────────────────────────────────────────────
const SupportVideoSchema = new mongoose.Schema({
  productId: { type: mongoose.Schema.Types.ObjectId, ref: "Product", required: true },
  title:     { type: String, required: true },
  url:       { type: String, required: true },
  timestamps: [{
    time:  { type: String, required: true },
    label: { type: String, required: true },
  }],
}, { timestamps: true });

// ─── AnalyticsEvent ──────────────────────────────────────────────────────────
const AnalyticsEventSchema = new mongoose.Schema({
  companyId: { type: mongoose.Schema.Types.ObjectId, ref: "Company", required: true },
  productId: { type: mongoose.Schema.Types.ObjectId, ref: "Product" },
  eventType: { type: String, required: true },
  details:   { type: mongoose.Schema.Types.Mixed },
}, { timestamps: true });

// ─── Exports ─────────────────────────────────────────────────────────────────
export const User               = mongoose.models.User               || mongoose.model("User",               UserSchema);
export const Company            = mongoose.models.Company            || mongoose.model("Company",            CompanySchema);
export const Product            = mongoose.models.Product            || mongoose.model("Product",            ProductSchema);
export const ProductResource    = mongoose.models.ProductResource    || mongoose.model("ProductResource",    ProductResourceSchema);
export const KnowledgeExtraction= mongoose.models.KnowledgeExtraction|| mongoose.model("KnowledgeExtraction",KnowledgeExtractionSchema);
export const ServiceBulletin    = mongoose.models.ServiceBulletin    || mongoose.model("ServiceBulletin",    ServiceBulletinSchema);
export const RepairHistory      = mongoose.models.RepairHistory      || mongoose.model("RepairHistory",      RepairHistorySchema);
export const OwnedProduct       = mongoose.models.OwnedProduct       || mongoose.model("OwnedProduct",       OwnedProductSchema);
export const MaintenanceTask    = mongoose.models.MaintenanceTask    || mongoose.model("MaintenanceTask",    MaintenanceTaskSchema);
export const DiagnosticSession  = mongoose.models.DiagnosticSession  || mongoose.model("DiagnosticSession",  DiagnosticSessionSchema);
export const SparePart          = mongoose.models.SparePart          || mongoose.model("SparePart",          SparePartSchema);
export const WarrantyPolicy     = mongoose.models.WarrantyPolicy     || mongoose.model("WarrantyPolicy",     WarrantyPolicySchema);
export const Recall             = mongoose.models.Recall             || mongoose.model("Recall",             RecallSchema);
export const Notification       = mongoose.models.Notification       || mongoose.model("Notification",       NotificationSchema);
export const CommunityFix       = mongoose.models.CommunityFix       || mongoose.model("CommunityFix",       CommunityFixSchema);
export const SupportVideo       = mongoose.models.SupportVideo       || mongoose.model("SupportVideo",       SupportVideoSchema);
export const AnalyticsEvent     = mongoose.models.AnalyticsEvent     || mongoose.model("AnalyticsEvent",     AnalyticsEventSchema);
