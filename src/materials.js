/** @param {unknown} value */
function numberOrZero(value) {
  const num = Number(value);
  return Number.isFinite(num) ? num : 0;
}
/** @param {unknown} value */
function roundQty(value) {
  return Number(numberOrZero(value).toFixed(2));
}
/** @param {Record<string, unknown>} row */
function normalizeJobMaterialRow(row) {
  const qtyRequired = roundQty(row?.qtyrequired ?? row?.qtyRequired);
  const qtyOrdered = roundQty(row?.qtyordered ?? row?.qtyOrdered);
  const qtyAllocated = roundQty(row?.qtyallocated ?? row?.qtyAllocated);
  const qtyReceived = roundQty(row?.qtyreceived ?? row?.qtyReceived);
  const outstandingQty = Math.max(
    0,
    roundQty(qtyRequired - qtyOrdered - qtyAllocated),
  );
  const coveredFromStockQty = roundQty(qtyAllocated + qtyReceived);
  let status = "not_ordered";
  if (qtyReceived >= qtyRequired && qtyRequired > 0) status = "ready";
  else if (coveredFromStockQty > 0 && outstandingQty <= 0 && qtyRequired > 0)
    status = "ready";
  else if (coveredFromStockQty > 0) status = "partially_received";
  else if (qtyOrdered >= qtyRequired && qtyRequired > 0) status = "ordered";
  else if (qtyOrdered > 0 || qtyAllocated > 0) status = "partially_ordered";
  return {
    id: row?.id,
    tenantId: row?.tenantid || row?.tenantId || "",
    jobId: row?.jobid || row?.jobId || "",
    code: row?.code || "",
    name: row?.name || row?.code || "",
    supplierId: row?.supplierid || row?.supplierId || "",
    qtyRequired,
    qtyOrdered,
    qtyAllocated,
    qtyReceived,
    outstandingQty,
    notes: row?.notes || "",
    sortOrder: Number(row?.sortorder ?? row?.sortOrder ?? 0) || 0,
    status,
    createdAt: row?.createdat || row?.createdAt || null,
    updatedAt: row?.updatedat || row?.updatedAt || null,
  };
}
module.exports = { roundQty, normalizeJobMaterialRow };
