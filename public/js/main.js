// ============================================================
// main.js — Client-side JavaScript for Bookshelf app
// ============================================================

// Confirm before deleting a book
function confirmDelete() {
  return window.confirm('Are you sure you want to delete this book? This cannot be undone.');
}

// Lazy-load cover images that failed — replace broken img with placeholder
document.querySelectorAll('img[onerror]').forEach(img => {
  img.addEventListener('error', function () {
    if (this.src !== window.location.origin + '/images/no-cover.svg') {
      this.src = '/images/no-cover.svg';
    }
  });
});

// Sync rating range <-> number input (handles direct typing)
const ratingRange = document.getElementById('ratingRange');
const ratingNum   = document.getElementById('rating');
const ratingDisp  = document.getElementById('ratingDisplay');

if (ratingRange && ratingNum && ratingDisp) {
  ratingNum.addEventListener('input', () => {
    const v = Math.min(10, Math.max(1, parseInt(ratingNum.value) || 1));
    ratingRange.value    = v;
    ratingDisp.textContent = v;
  });
}
