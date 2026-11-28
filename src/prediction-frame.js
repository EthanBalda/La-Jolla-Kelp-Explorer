(() => {
  const frame = document.querySelector('#predictionFrame');
  if (!frame) return;
  let observer;
  function connect() {
    observer?.disconnect();
    const main = frame.contentDocument?.querySelector('main');
    if (!main) return;
    const resize = () => {
      frame.style.height = `${Math.ceil(main.getBoundingClientRect().height) + 2}px`;
    };
    observer = new ResizeObserver(resize);
    observer.observe(main);
    resize();
  }
  frame.addEventListener('load', connect);
  if (frame.contentDocument?.readyState === 'complete') connect();
})();
