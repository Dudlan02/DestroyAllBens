const BEN_PATHS = ['Ben.png', 'assets/Ben.png'];

export function loadAssets() {
  return new Promise((resolve, reject) => {
    const tryLoad = (index) => {
      if (index >= BEN_PATHS.length) {
        reject(new Error('Could not load Ben.png — place your image at Ben.png in the project root.'));
        return;
      }

      const benHead = new Image();
      benHead.onload = () => resolve({ benHead });
      benHead.onerror = () => tryLoad(index + 1);
      benHead.src = BEN_PATHS[index];
    };

    tryLoad(0);
  });
}
