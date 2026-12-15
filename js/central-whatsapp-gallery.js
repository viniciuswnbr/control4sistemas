(function () {
  function initGallery(root) {
    var slides = Array.prototype.slice.call(root.querySelectorAll('[data-gallery-slide]'));
    var thumbs = Array.prototype.slice.call(root.querySelectorAll('[data-gallery-thumb]'));
    var prevBtn = root.querySelector('[data-gallery-prev]');
    var nextBtn = root.querySelector('[data-gallery-next]');
    var counterEl = root.querySelector('[data-gallery-counter]');
    var titleEl = root.querySelector('[data-gallery-title]');
    var captionEl = root.querySelector('[data-gallery-caption]');

    if (!slides.length) return;
    var index = 0;

    function render(nextIndex) {
      index = (nextIndex + slides.length) % slides.length;
      slides.forEach(function (slide, idx) {
        var active = idx === index;
        slide.hidden = !active;
        slide.classList.toggle('hidden', !active);
        slide.classList.toggle('flex', active);
        slide.setAttribute('aria-hidden', active ? 'false' : 'true');
      });
      thumbs.forEach(function (thumb, idx) {
        var active = idx === index;
        thumb.setAttribute('aria-selected', active ? 'true' : 'false');
        thumb.classList.toggle('border-emerald-400', active);
        thumb.classList.toggle('bg-slate-800/90', active);
        thumb.classList.toggle('text-white', active);
        thumb.classList.toggle('border-slate-800', !active);
        thumb.classList.toggle('bg-slate-900/70', !active);
        thumb.classList.toggle('text-slate-400', !active);
      });

      var activeSlide = slides[index];
      if (counterEl) counterEl.textContent = (index + 1) + ' / ' + slides.length;
      if (titleEl) titleEl.textContent = activeSlide.getAttribute('data-title') || '';
      if (captionEl) captionEl.textContent = activeSlide.getAttribute('data-caption') || '';
    }

    if (prevBtn) {
      prevBtn.addEventListener('click', function () {
        render(index - 1);
      });
    }
    if (nextBtn) {
      nextBtn.addEventListener('click', function () {
        render(index + 1);
      });
    }
    thumbs.forEach(function (thumb, idx) {
      thumb.addEventListener('click', function () {
        render(idx);
      });
    });

    root.addEventListener('keydown', function (e) {
      if (e.key === 'ArrowLeft') {
        e.preventDefault();
        render(index - 1);
      } else if (e.key === 'ArrowRight') {
        e.preventDefault();
        render(index + 1);
      }
    });

    var touchStartX = null;
    root.addEventListener('touchstart', function (e) {
      if (e.touches && e.touches.length === 1) {
        touchStartX = e.touches[0].clientX;
      }
    }, { passive: true });
    root.addEventListener('touchend', function (e) {
      if (touchStartX === null || !e.changedTouches || !e.changedTouches.length) return;
      var deltaX = e.changedTouches[0].clientX - touchStartX;
      touchStartX = null;
      if (Math.abs(deltaX) > 40) {
        render(deltaX < 0 ? index + 1 : index - 1);
      }
    }, { passive: true });

    render(0);
  }

  document.querySelectorAll('[data-cw-gallery]').forEach(initGallery);
})();
