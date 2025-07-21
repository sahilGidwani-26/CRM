import {Schema, model} from "mongoose";

const TaskSchema = new Schema(
  {
    tenantId: {type: Schema.Types.ObjectId, required: true, ref: "Tenant"},
    assignedTo: {type: Schema.Types.ObjectId, required: true, ref: "User"},
    title: {type: String, required: true},
    description: {type: String},
    dueDate: {type: Date},
    status: {
      type: String,
      enum: ["open", "in-progress", "completed"],
      default: "open",
    },
    priority: {
      type: String,
      enum: ["low", "medium", "high"],
      default: "low",
    },
    createdAt: {type: Date, default: Date.now},
  },
  {timestamps: true}
);

export default model("Task", TaskSchema);
