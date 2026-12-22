(function () {
  function initGallery(root) {
    var slides = Array.prototype.slice.call(root.querySelectorAll('[data-gallery-slide]'));
    var thumbs = Array.prototype.slice.call(root.querySelectorAll('[data-gallery-thumb]'));
    var dots = Array.prototype.slice.call(root.querySelectorAll('[data-gallery-dot]'));
    var prevBtns = Array.prototype.slice.call(root.querySelectorAll('[data-gallery-prev]'));
    var nextBtns = Array.prototype.slice.call(root.querySelectorAll('[data-gallery-next]'));
    var stageEl = root.querySelector('[data-gallery-stage]') || root;
    var counterEl = root.querySelector('[data-gallery-counter]');
    var titleEl = root.querySelector('[data-gallery-title]');
    var captionEl = root.querySelector('[data-gallery-caption]');

    if (!slides.length) return;

    var rawDefault = parseInt(root.getAttribute('data-default-index') || '1', 10);
    var defaultIndex = !isNaN(rawDefault) && rawDefault >= 0 && rawDefault < slides.length ? rawDefault : 0;
    var index = defaultIndex;

    var activeThumbClasses = ['border-emerald-400', 'bg-emerald-500/15', 'text-white', 'ring-2', 'ring-emerald-400/40', 'shadow-lg', 'shadow-emerald-500/10'];
    var inactiveThumbClasses = ['border-slate-700', 'bg-slate-800/80', 'text-slate-300'];

    function setClasses(el, addList, removeList) {
      removeList.forEach(function (cls) { el.classList.remove(cls); });
      addList.forEach(function (cls) { el.classList.add(cls); });
    }

    function render(nextIndex) {
      index = (nextIndex + slides.length) % slides.length;
      slides.forEach(function (slide, idx) {
        var active = idx === index;
        slide.hidden = !active;
        slide.classList.toggle('hidden', !active);
        slide.classList.toggle('flex', active);
        slide.setAttribute('aria-hidden', active ? 'false' : 'true');
        if (!active) {
          var vid = slide.querySelector('video');
          if (vid && !vid.paused) {
            vid.pause();
          }
        } else {
          var activeVid = slide.querySelector('video');
          if (activeVid && activeVid.readyState === 0) {
            activeVid.load();
          }
        }
      });

      thumbs.forEach(function (thumb, idx) {
        var active = idx === index;
        thumb.setAttribute('aria-selected', active ? 'true' : 'false');
        if (active) {
          setClasses(thumb, activeThumbClasses, inactiveThumbClasses);
        } else {
          setClasses(thumb, inactiveThumbClasses, activeThumbClasses);
        }
      });

      dots.forEach(function (dot, idx) {
        var active = idx === index;
        dot.setAttribute('aria-current', active ? 'true' : 'false');
        dot.classList.toggle('w-7', active);
        dot.classList.toggle('bg-emerald-400', active);
        dot.classList.toggle('w-2.5', !active);
        dot.classList.toggle('bg-slate-600', !active);
      });

      var activeSlide = slides[index];
      if (counterEl) counterEl.textContent = (index + 1) + ' / ' + slides.length;
      if (titleEl) titleEl.textContent = activeSlide.getAttribute('data-title') || '';
      if (captionEl) captionEl.textContent = activeSlide.getAttribute('data-caption') || '';
    }

    prevBtns.forEach(function (btn) {
      btn.addEventListener('click', function () {
        render(index - 1);
      });
    });

    nextBtns.forEach(function (btn) {
      btn.addEventListener('click', function () {
        render(index + 1);
      });
    });

    thumbs.forEach(function (thumb, idx) {
      thumb.addEventListener('click', function () {
        render(idx);
      });
    });

    dots.forEach(function (dot, idx) {
      dot.addEventListener('click', function () {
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
    var touchStartY = null;
    stageEl.addEventListener('touchstart', function (e) {
      if (e.touches && e.touches.length === 1) {
        touchStartX = e.touches[0].clientX;
        touchStartY = e.touches[0].clientY;
      }
    }, { passive: true });

    stageEl.addEventListener('touchend', function (e) {
      if (touchStartX === null || touchStartY === null || !e.changedTouches || !e.changedTouches.length) return;
      var deltaX = e.changedTouches[0].clientX - touchStartX;
      var deltaY = e.changedTouches[0].clientY - touchStartY;
      touchStartX = null;
      touchStartY = null;
      if (Math.abs(deltaX) > 40 && Math.abs(deltaX) > Math.abs(deltaY)) {
        render(deltaX < 0 ? index + 1 : index - 1);
      }
    }, { passive: true });

    render(defaultIndex);
  }

  function initVideoOverlays() {
    document.querySelectorAll('[data-cw-video-box]').forEach(function (box) {
      var video = box.querySelector('video');
      var playBtn = box.querySelector('[data-cw-video-play]');
      if (!video || !playBtn) return;

      function hideOverlay() {
        playBtn.hidden = true;
        playBtn.classList.add('hidden');
      }

      function showOverlay() {
        playBtn.hidden = false;
        playBtn.classList.remove('hidden');
      }

      playBtn.addEventListener('click', function () {
        hideOverlay();
        var promise = video.play();
        if (promise && typeof promise.catch === 'function') {
          promise.catch(function () {
            video.muted = true;
            video.play().catch(showOverlay);
          });
        }
      });

      video.addEventListener('click', function () {
        if (video.paused && playBtn.hidden) {
          video.play().catch(function () {});
        }
      });

      video.addEventListener('play', hideOverlay);
      video.addEventListener('ended', showOverlay);
    });
  }

  document.querySelectorAll('[data-cw-gallery]').forEach(initGallery);
  initVideoOverlays();
})();
