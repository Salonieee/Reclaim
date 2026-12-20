import Claim from '../models/Claim.js';
import Item from '../models/Item.js';
import { HttpError } from '../middleware/errors.js';

// Contact emails are shared only between the two people of an approved claim.
function withContacts(claim, viewerId) {
  const data = claim.toJSON();
  const poster = data.item?.postedBy;
  const isPoster = poster?._id?.equals(viewerId);
  const approved = data.status === 'approved';

  if (data.claimant?.email && !(approved && isPoster)) delete data.claimant.email;
  if (poster?.email && !(approved && !isPoster)) delete poster.email;
  return data;
}

const withDetails = (query) =>
  query
    .populate('claimant', 'name email')
    .populate({ path: 'item', populate: { path: 'postedBy', select: 'name email' } });

export async function createClaim(req, res) {
  const item = await Item.findById(req.params.id);
  if (!item) throw new HttpError(404, 'Item not found');
  if (item.postedBy.equals(req.userId)) throw new HttpError(400, 'You cannot claim your own post');
  if (item.status !== 'open') throw new HttpError(409, 'This item has already been returned');
  if (await Claim.exists({ item: item._id, claimant: req.userId })) {
    throw new HttpError(409, 'You have already claimed this item');
  }

  const claim = await Claim.create({ item: item._id, claimant: req.userId, message: req.body?.message });
  res.status(201).json(claim);
}

// The poster sees every claim on the item; anyone else sees only their own.
export async function listItemClaims(req, res) {
  const item = await Item.findById(req.params.id);
  if (!item) throw new HttpError(404, 'Item not found');

  const filter = { item: item._id };
  if (!item.postedBy.equals(req.userId)) filter.claimant = req.userId;

  const claims = await withDetails(Claim.find(filter).sort({ createdAt: -1 }));
  res.json(claims.map((claim) => withContacts(claim, req.userId)));
}

export async function listMyClaims(req, res) {
  const claims = await withDetails(Claim.find({ claimant: req.userId }).sort({ createdAt: -1 }));
  res.json(claims.map((claim) => withContacts(claim, req.userId)));
}

export async function decideClaim(req, res) {
  const status = req.body?.status;
  if (!['approved', 'rejected'].includes(status)) {
    throw new HttpError(400, 'Status must be approved or rejected');
  }

  const claim = await Claim.findById(req.params.id).populate('item');
  if (!claim) throw new HttpError(404, 'Claim not found');
  if (!claim.item.postedBy.equals(req.userId)) {
    throw new HttpError(403, 'Only the person who posted the item can decide its claims');
  }
  if (claim.status !== 'pending') throw new HttpError(409, 'This claim has already been decided');

  if (status === 'approved') {
    // Atomic open -> returned switch, so two approvals at once cannot both succeed.
    const item = await Item.findOneAndUpdate({ _id: claim.item._id, status: 'open' }, { status: 'returned' });
    if (!item) throw new HttpError(409, 'This item has already been returned');
    await Claim.updateMany({ item: item._id, _id: { $ne: claim._id }, status: 'pending' }, { status: 'rejected' });
  }

  claim.status = status;
  await claim.save();
  res.json({ id: claim.id, status: claim.status });
}
