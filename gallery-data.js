(() => {
  const uploadFriends = new Set([5, 6, 10, 13, 18, 19, 24, 26, 27, 35, 36, 39, 41, 42, 43, 52, 55, 56, 57, 58]);
  const uploadSilly = new Set([1, 9, 12, 13, 16, 22, 30, 34, 37, 58, 59, 60, 61, 62, 63]);
  const pdfFriends = new Set([10, 15, 45, 60, 80, 84, 90, 105]);
  const pdfSilly = new Set([4, 8, 16, 20, 65, 76, 97, 107]);
  const pdfPages = [
    1, 2, 3, 4, 5, 6, 8, 9, 10, 11, 12, 15, 16, 19, 20, 22, 25, 28, 29,
    33, 34, 35, 36, 41, 42, 48, 50, 51, 52, 55, 58, 61, 71, 74, 77,
    24, 26, 37, 38, 40, 45, 47, 49, 54, 60, 65, 67, 73, 75, 76, 78, 80,
    84, 90, 93, 94, 96, 97, 98, 99, 102, 105, 107
  ];
  const usCaptions = [
    "A little moment to keep", "Our story, in one frame", "A day that feels like us",
    "One for the scrapbook", "A smile I'll remember", "A little page from forever",
    "The two of us, again", "An ordinary day made special"
  ];
  const friendsCaptions = [
    "Our people, our memories", "The good company", "A table full of stories",
    "All together now", "The lovely people around us", "Good times with good people"
  ];
  const photos = [];

  for (let number = 1; number <= 63; number++) {
    const section = uploadFriends.has(number) ? "friends" : "us";
    const caption = number === 2 ? "The natural smile I love"
      : number === 25 ? "Our favourite temple photo"
      : section === "friends" ? friendsCaptions[(number - 1) % friendsCaptions.length]
      : usCaptions[(number - 1) % usCaptions.length];
    photos.push({
      id: `upload-${String(number).padStart(2, "0")}`,
      src: `images/uploads/upload-${String(number).padStart(2, "0")}.jpg`,
      caption,
      section,
      silly: uploadSilly.has(number),
      kind: "uploaded"
    });
  }

  pdfPages.forEach((page, index) => {
    const section = pdfFriends.has(page) ? "friends" : "us";
    const caption = section === "friends"
      ? friendsCaptions[(index + 2) % friendsCaptions.length]
      : usCaptions[(index + 3) % usCaptions.length];
    photos.push({
      id: `pdf-${String(page).padStart(3, "0")}`,
      src: `images/pdf/page-${String(page).padStart(3, "0")}.jpg`,
      caption,
      section,
      silly: pdfSilly.has(page),
      kind: "pdf",
      sourcePage: page
    });
  });

  window.photoMemories = photos;
})();
