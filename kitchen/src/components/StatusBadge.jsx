function StatusBadge({ status }) {
  const normalized = (status || '').toLowerCase();
  let modifier = 'status-badge--new';
  if (normalized === 'accepted') modifier = 'status-badge--accepted';
  else if (normalized === 'preparing') modifier = 'status-badge--preparing';
  else if (normalized === 'ready') modifier = 'status-badge--ready';
  else if (normalized === 'completed') modifier = 'status-badge--completed';

  return <span className={`status-badge ${modifier}`}>{status}</span>;
}

export default StatusBadge;
