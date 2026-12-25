import mongoose from "mongoose";
import { withDbReady } from "../config/db.js";
import { CmsRecord } from "../models/CmsRecord.js";
import { VisitorMessage } from "../models/VisitorMessage.js";

function serializeRecord(doc) {
  return {
    id: String(doc._id || doc.id),
    moduleKey: doc.moduleKey,
    visible: doc.visible !== false,
    displayOrder: typeof doc.displayOrder === "number" ? doc.displayOrder : 1,
    ...(doc.data || {}),
    createdAt: doc.createdAt,
    updatedAt: doc.updatedAt,
  };
}

function serializeMessage(doc) {
  return {
    id: String(doc._id || doc.id),
    type: doc.type,
    topic: doc.topic || "",
    name: doc.name || "",
    email: doc.email || "",
    phone: doc.phone || "",
    message: doc.message || "",
    question: doc.question || "",
    createdAt: doc.createdAt,
  };
}

export function createMongooseCmsStore() {
  return withDbReady({
    async listPublicAll() {
      const docs = await CmsRecord.find({ visible: true })
        .sort({ displayOrder: 1, createdAt: 1 })
        .lean();
      return docs.map(serializeRecord);
    },
    async listByModule(moduleKey) {
      const docs = await CmsRecord.find({ moduleKey })
        .sort({ displayOrder: 1, createdAt: 1 })
        .lean();
      return docs.map(serializeRecord);
    },
    async findRecordById(moduleKey, id) {
      if (!mongoose.isValidObjectId(id)) return null;
      const doc = await CmsRecord.findOne({ _id: id, moduleKey }).lean();
      return doc ? serializeRecord(doc) : null;
    },
    async createRecord(moduleKey, data, displayOrder = 1) {
      const created = await CmsRecord.create({
        moduleKey,
        data,
        visible: true,
        displayOrder,
      });
      return serializeRecord(created.toObject());
    },
    async updateRecord(moduleKey, id, data, displayOrder) {
      if (!mongoose.isValidObjectId(id)) return null;
      const update = { data };
      if (typeof displayOrder === "number") update.displayOrder = displayOrder;
      const updated = await CmsRecord.findOneAndUpdate(
        { _id: id, moduleKey },
        update,
        { returnDocument: "after" },
      ).lean();
      return updated ? serializeRecord(updated) : null;
    },
    async upsertSingleton(moduleKey, data) {
      const existing = await CmsRecord.findOne({ moduleKey });
      if (existing) {
        existing.data = data;
        existing.visible = true;
        await existing.save();
        return serializeRecord(existing.toObject());
      }
      return this.createRecord(moduleKey, data, 1);
    },
    async toggleRecordVisibility(moduleKey, id) {
      if (!mongoose.isValidObjectId(id)) return null;
      const existing = await CmsRecord.findOne({ _id: id, moduleKey });
      if (!existing) return null;
      existing.visible = existing.visible === false;
      await existing.save();
      return serializeRecord(existing.toObject());
    },
    async deleteRecord(moduleKey, id) {
      if (!mongoose.isValidObjectId(id)) return false;
      const res = await CmsRecord.findOneAndDelete({ _id: id, moduleKey });
      return Boolean(res);
    },
    async createMessage(payload) {
      const created = await VisitorMessage.create(payload);
      return serializeMessage(created.toObject());
    },
    async listMessages(types) {
      const docs = await VisitorMessage.find({ type: { $in: types } })
        .sort({ createdAt: -1 })
        .lean();
      return docs.map(serializeMessage);
    },
    async findMessageById(id) {
      if (!mongoose.isValidObjectId(id)) return null;
      const doc = await VisitorMessage.findById(id).lean();
      return doc ? serializeMessage(doc) : null;
    },
    async deleteMessage(id) {
      if (!mongoose.isValidObjectId(id)) return false;
      const res = await VisitorMessage.findByIdAndDelete(id);
      return Boolean(res);
    },
  });
}
