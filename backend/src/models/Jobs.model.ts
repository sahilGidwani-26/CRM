import mongoose, { Schema } from "mongoose";

const jobSchema = new Schema({
  tenantId: { type: Schema.Types.ObjectId, required: true },
  customer: { type: Schema.Types.ObjectId, ref: "Customer", required: true },
  source: { type: String, required: true },
  referredBy: { type: String },
  serviceType: {
    type: String,
    enum: ["Carried by User", "Courier", "On Site", "Pickup"],
    required: true,
  },
  jobType: {
    type: String,
    enum: ["AMC", "Free", "No Warranty", "Return", "Warranty"],
    required: true,
  },
  assignee: { type: Schema.Types.ObjectId, ref: "Employee", required: true },
  deviceInfo: {
    deviceType: {
      type: String,
      enum: ["Laptop", "Desktop", "All in One", "Monitor", "Projector", "CCTV", "Motherboard", "Printer"],
      required: true,
    },
    deviceBrand: { type: String, required: true },
    deviceModel: { type: String, required: true },
    serialNumber: { type: String, required: true },
    accessories: { type: String },
    storageLocation: { type: String },
    devicePassword: { type: String },
  },
  serviceInfo: {
    service: { type: String },
    tags: [{ type: String }],
    hardwareConfigurations: { type: String },
    remarks: { type: String },
  },
  status: { type: String, enum: ["open", "in-progress", "completed"], default: "open" },
  title: { type: String, required: true }, // Add title
  description: { type: String },
  priority: { type: String, enum: ["low", "medium", "high"], default: "medium" }, // Add priority
  dueDate: { type: Date },
  comments: [{ type: String }],
  createdAt: { type: Date, default: Date.now },
  updatedAt: { type: Date, default: Date.now },
});

export default mongoose.model("Job", jobSchema);