(() => {
  const map = document.querySelector('#project-map');
  if (!map) return;

  const returnLink = document.querySelector('.map-return');
  if (returnLink) {
    const updateReturnLink = () => {
      // Topic links leave the page's scroll padding above their target.
      const topPadding = parseFloat(getComputedStyle(document.documentElement).scrollPaddingTop) || 0;
      returnLink.hidden = Math.floor(map.getBoundingClientRect().bottom) > topPadding;
    };
    window.addEventListener('scroll', updateReturnLink, { passive: true });
    window.addEventListener('resize', updateReturnLink);
    window.addEventListener('pageshow', updateReturnLink);
    updateReturnLink();
  }

  const scroller = map.querySelector('.map-scroll');
  const branches = [...map.querySelectorAll('.map-branch')];
  const controls = map.querySelector('.map-controls');
  const buttons = [...controls.querySelectorAll('button[data-map-index]')];
  const position = controls.querySelector('.map-position');
  const compact = window.matchMedia('(max-width: 72rem)');
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
  let frame = 0;

  // Account for the scroller's snap padding and the final panel's scroll limit.
  const branchOffset = (branch) => {
    const padding = parseFloat(getComputedStyle(scroller).scrollPaddingLeft) || 0;
    const offset = branch.getBoundingClientRect().left - scroller.getBoundingClientRect().left
      + scroller.scrollLeft - padding;
    return Math.max(0, Math.min(offset, scroller.scrollWidth - scroller.clientWidth));
  };

  const update = () => {
    frame = 0;
    if (!compact.matches) return;
    const active = branches.reduce((nearest, branch, index) => (
      Math.abs(branchOffset(branch) - scroller.scrollLeft)
        < Math.abs(branchOffset(branches[nearest]) - scroller.scrollLeft) ? index : nearest
    ), 0);
    buttons.forEach((button, index) => {
      if (index === active) button.setAttribute('aria-current', 'true');
      else button.removeAttribute('aria-current');
    });
    position.textContent = `${active + 1} / ${branches.length}`;
  };
  const scheduleUpdate = () => {
    if (!frame) frame = requestAnimationFrame(update);
  };

  buttons.forEach((button, index) => {
    button.addEventListener('click', () => {
      scroller.scrollTo({
        left: branchOffset(branches[index]),
        behavior: reducedMotion.matches ? 'instant' : 'smooth',
      });
      scheduleUpdate();
    });
  });
  scroller.addEventListener('scroll', scheduleUpdate, { passive: true });
  window.addEventListener('resize', scheduleUpdate);
  controls.hidden = false;
  update();
})();
