(() => {
  const outputScale = 2;
  const cardImageVersion = "20261206";
  const shareMetadata = {
    one: {
      title: "今日のあなたのカードはこれです。",
      fileName: "meowracle-one-oracle.png",
      shareText: "Meowracleで今日のカードを引いてみませんか？",
      cardCount: 1,
    },
    three: {
      title: "あなたへの3枚のカード",
      fileName: "meowracle-three-card.png",
      shareText: "Meowracleであなたへの3枚のカードを引いてみませんか？",
      cardCount: 3,
    },
    celtic: {
      title: "あなたへの10枚のカード",
      fileName: "meowracle-celtic-cross.png",
      shareText: "Meowracleでケルト十字を占ってみませんか？",
      cardCount: 10,
    },
  };
  const threeCardPositions = {
    1: { x: 273, y: 220, width: 222, height: 355 },
    2: { x: 436, y: 650, width: 222, height: 355 },
    3: { x: 110, y: 650, width: 222, height: 355 },
  };

  function loadImage(source) {
    return new Promise((resolve, reject) => {
      const image = new Image();
      image.addEventListener("load", () => resolve(image), { once: true });
      image.addEventListener(
        "error",
        () => reject(new Error(`共有画像を読み込めませんでした: ${source}`)),
        { once: true }
      );
      image.src = source;
    });
  }

  function validateShareRequest(type, cards, layout) {
    const metadata = shareMetadata[type];
    if (!metadata || !Array.isArray(cards) || cards.length !== metadata.cardCount) {
      throw new Error("共有するカード情報が不正です。");
    }

    cards.forEach((card) => {
      const cardNumber = Number(card.cardNumber);
      if (
        !Number.isInteger(cardNumber) ||
        cardNumber < 0 ||
        cardNumber > 21 ||
        typeof card.isReversed !== "boolean"
      ) {
        throw new Error("共有するカード情報が不正です。");
      }
    });

    if (type === "three") {
      const positions = new Set(cards.map((card) => card.position));
      if (
        ![1, 2, 3].every((position) => positions.has(position)) ||
        cards.some(
          (card) => typeof card.positionLabel !== "string" || !card.positionLabel.trim()
        )
      ) {
        throw new Error("3枚引きのカード順が不正です。");
      }
    }

    if (type === "celtic") {
      const positions = new Set(cards.map((card) => card.position));
      const layoutPositions = new Set(layout.map((slot) => slot.position));
      if (
        !Array.from({ length: 10 }, (_, index) => index + 1).every(
          (position) => positions.has(position) && layoutPositions.has(position)
        )
      ) {
        throw new Error("ケルト十字のカード配置が不正です。");
      }
    }
  }

  function drawTitle(context, title, y, canvasWidth) {
    context.save();
    context.fillStyle = "#51406e";
    context.font = '600 27px "Noto Serif JP", "Yu Mincho", serif';
    context.textAlign = "center";
    context.textBaseline = "middle";
    context.fillText(title, canvasWidth / 2, y, canvasWidth - 80);
    context.restore();
  }

  function drawCard(context, image, card, placement) {
    const imageScale = Math.min(
      placement.width / image.naturalWidth,
      placement.height / image.naturalHeight
    );
    const imageWidth = image.naturalWidth * imageScale;
    const imageHeight = image.naturalHeight * imageScale;
    const centerX = placement.center
      ? placement.x
      : placement.x + placement.width / 2;
    const centerY = placement.center
      ? placement.y
      : placement.y + placement.height / 2;
    const rotation =
      ((placement.rotation ?? 0) + (card.isReversed ? 180 : 0)) * Math.PI / 180;

    context.save();
    context.translate(centerX, centerY);
    context.rotate(rotation);
    context.shadowColor = "rgb(36 24 61 / 32%)";
    context.shadowBlur = 12;
    context.shadowOffsetY = 5;
    context.drawImage(
      image,
      -imageWidth / 2,
      -imageHeight / 2,
      imageWidth,
      imageHeight
    );
    context.restore();
  }

  function drawPositionCaption(context, card, placement) {
    const captionHeight = 48;
    const captionGap = 8;
    const captionY = placement.y + placement.height + captionGap;

    context.save();
    context.fillStyle = "rgb(255 250 240 / 94%)";
    context.fillRect(placement.x, captionY, placement.width, captionHeight);
    context.strokeStyle = "rgb(198 162 83 / 88%)";
    context.lineWidth = 2;
    context.strokeRect(placement.x, captionY, placement.width, captionHeight);
    context.fillStyle = "#51406e";
    context.font = '600 26px "Noto Serif JP", "Yu Mincho", serif';
    context.textAlign = "center";
    context.textBaseline = "middle";
    context.fillText(
      `${card.position}. ${card.positionLabel}`,
      placement.x + placement.width / 2,
      captionY + captionHeight / 2,
      placement.width - 12
    );
    context.restore();
  }

  function drawThreeCardReading(context, cards, images) {
    cards.forEach((card) => {
      const placement = threeCardPositions[card.position];
      drawCard(context, images.get(card.cardNumber), card, placement);
      drawPositionCaption(context, card, placement);
    });
  }

  function drawCelticReading(context, cards, images, layout, canvasWidth, canvasHeight) {
    const board = {
      x: canvasWidth * 0.128,
      y: canvasHeight * 0.212,
      width: canvasWidth * 0.744,
      height: canvasHeight * 0.556,
    };

    cards.forEach((card) => {
      const slot = layout.find((item) => item.position === card.position);
      drawCard(context, images.get(card.cardNumber), card, {
        center: true,
        x: board.x + slot.centerX * board.width,
        y: board.y + slot.centerY * board.height,
        width: slot.width * board.width,
        height: slot.height * board.height,
        rotation: slot.rotation,
      });
    });
  }

  function canvasToPng(canvas) {
    return new Promise((resolve, reject) => {
      canvas.toBlob((blob) => {
        if (blob) {
          resolve(blob);
          return;
        }
        reject(new Error("PNG画像を作成できませんでした。"));
      }, "image/png");
    });
  }

  async function createPng({ type, cards, layout = [] }) {
    validateShareRequest(type, cards, layout);
    const background = await loadImage("images/share_background.png");
    const cardImages = await Promise.all(
      cards.map((card) =>
        loadImage(
          `images/card_${String(Number(card.cardNumber)).padStart(2, "0")}.png?v=${cardImageVersion}`
        )
      )
    );

    const canvas = document.createElement("canvas");
    canvas.width = background.naturalWidth * outputScale;
    canvas.height = background.naturalHeight * outputScale;
    const context = canvas.getContext("2d");
    if (!context) {
      throw new Error("共有画像を作成できませんでした。");
    }

    context.scale(outputScale, outputScale);
    context.drawImage(background, 0, 0);
    const metadata = shareMetadata[type];
    drawTitle(
      context,
      metadata.title,
      type === "celtic" ? 216 : type === "three" ? 190 : 205,
      background.naturalWidth
    );
    const images = new Map(
      cards.map((card, index) => [card.cardNumber, cardImages[index]])
    );

    if (type === "one") {
      drawCard(context, images.get(cards[0].cardNumber), cards[0], {
        center: true,
        x: background.naturalWidth / 2,
        y: 670,
        width: 512,
        height: 820,
      });
    } else if (type === "three") {
      drawThreeCardReading(context, cards, images);
    } else {
      drawCelticReading(
        context,
        cards,
        images,
        layout,
        background.naturalWidth,
        background.naturalHeight
      );
    }

    return canvasToPng(canvas);
  }

  window.MeowracleShare = Object.freeze({
    createPng,
    getMetadata(type) {
      const metadata = shareMetadata[type];
      if (!metadata) {
        throw new Error("共有方法が不正です。");
      }
      return metadata;
    },
  });
})();
