import Item from '../models/Item.js';
import Claim from '../models/Claim.js';
import { HttpError } from '../middleware/errors.js';

const PAGE_SIZE = 12;
const EDITABLE_FIELDS = ['type', 'title', 'description', 'category', 'location', 'date'];

const pickEditable = (body = {}) =>
  Object.fromEntries(EDITABLE_FIELDS.filter((key) => key in body).map((key) => [key, body[key]]));

const escapeRegex = (text) => text.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

async function findOwnItem(req) {
  const item = await Item.findById(req.params.id);
  if (!item) throw new HttpError(404, 'Item not found');
  if (!item.postedBy.equals(req.userId)) throw new HttpError(403, 'You can only change your own posts');
  return item;
}

export async function listItems(req, res) {
  const { q, type, category, status } = req.query;
  const filter = {};

  for (const [key, value] of Object.entries({ type, category, status })) {
    if (typeof value === 'string' && value) filter[key] = value;
  }
  if (typeof q === 'string' && q.trim()) {
    const pattern = new RegExp(escapeRegex(q.trim()), 'i');
    filter.$or = [{ title: pattern }, { description: pattern }, { location: pattern }];
  }

  const page = Math.max(1, Number.parseInt(req.query.page, 10) || 1);
  const [items, total] = await Promise.all([
    Item.find(filter)
      .sort({ createdAt: -1 })
      .skip((page - 1) * PAGE_SIZE)
      .limit(PAGE_SIZE)
      .populate('postedBy', 'name'),
    Item.countDocuments(filter),
  ]);

  res.json({ items, page, totalPages: Math.max(1, Math.ceil(total / PAGE_SIZE)) });
}

export async function listMyItems(req, res) {
  res.json(await Item.find({ postedBy: req.userId }).sort({ createdAt: -1 }).populate('postedBy', 'name'));
}

export async function getItem(req, res) {
  const item = await Item.findById(req.params.id).populate('postedBy', 'name');
  if (!item) throw new HttpError(404, 'Item not found');
  res.json(item);
}

export async function createItem(req, res) {
  const item = await Item.create({ ...pickEditable(req.body), postedBy: req.userId });
  res.status(201).json(item);
}

export async function updateItem(req, res) {
  const item = await findOwnItem(req);
  item.set(pickEditable(req.body));
  res.json(await item.save());
}

export async function deleteItem(req, res) {
  const item = await findOwnItem(req);
  await Claim.deleteMany({ item: item._id });
  await item.deleteOne();
  res.status(204).end();
}
