let hardnessSlider;
let hardness = 100;

function preload(){
  img1 = loadImage("M.svg");
  img2 = loadImage("I.svg");
  img3 = loadImage("C.svg");
  img4 = loadImage("O.svg");
}

function setup() {
  createCanvas(windowWidth, windowHeight);
  
  // Create hardness slider
  hardnessSlider = createSlider(0, 100, 100, 1);
  hardnessSlider.position((windowWidth - 200) / 2, 20);
  hardnessSlider.style('accent-color', '#94A0AC');
  hardnessSlider.style('width', '200px');
  
  drawPattern();
}

function draw() {
  if (hardnessSlider.value() !== hardness) {
    hardness = hardnessSlider.value();
    drawPattern();
  }
  
  noStroke();
}

function drawPattern() {
  background(255);
  fill(0);
  strokeWeight(1);
  rectMode(CENTER);
  imageMode(CENTER);
  
  // Map hardness (0-100) to space (150-25) and attemptNumber (150-3500)
  let space = map(hardness, 0, 100, 65, 25);
  let attemptNumber = floor(map(hardness, 0, 100, 300, 3500));
  
  let lettersize = space - 3;
  let images = [img1, img2, img3, img4];
  let gridCols = floor(width / space);
  let gridRows = floor(height / space);
  
  // Calculate offset to center the grid
  let gridWidth = gridCols * space;
  let gridHeight = gridRows * space;
  let offsetX = (width - gridWidth) / 2;
  let offsetY = (height - gridHeight) / 2;
  
  // Track which cells are occupied
  let occupied = [];
  for (let i = 0; i <= gridCols; i++) {
    occupied[i] = [];
    for (let j = 0; j <= gridRows; j++) {
      occupied[i][j] = false;
    }
  }
  
  // Place MICO words randomly - increased attempts
  for (let attempt = 0; attempt < attemptNumber; attempt++) {
    let isHorizontal = random() > 0.5;
    let startCol = floor(random(gridCols));
    let startRow = floor(random(gridRows));
    
    // Check if MICO can fit
    let canPlace = true;
    if (isHorizontal && startCol + 4 < gridCols) {
      for (let i = 0; i < 4; i++) {
        if (startCol + i >= gridCols || startRow >= gridRows || occupied[startCol + i][startRow]) {
          canPlace = false;
          break;
        }
      }
      // Removed adjacent duplicate checking to allow denser packing
      
      if (canPlace) {
        // Place MICO horizontally
        let xOffset = 0;
        for (let i = 0; i < 4; i++) {
          let col = startCol + i;
          occupied[col][startRow] = true;
          let img = images[i];
          let h = lettersize;
          let w = h * (img.width / img.height);
          
          // I and C get half-width boxes
          let boxWidth = (i === 1 || i === 2) ? space / 2 : space;
          
          let x = startCol * space + xOffset + boxWidth / 2 + offsetX;
          let y = startRow * space + space / 2 + offsetY;
          image(img, x, y, w, h);
          
          xOffset += boxWidth;
        }
      }
    } else if (!isHorizontal && startRow + 4 < gridRows) {
      for (let i = 0; i < 4; i++) {
        if (startCol >= gridCols || startRow + i >= gridRows || occupied[startCol][startRow + i]) {
          canPlace = false;
          break;
        }
      }
      // Removed adjacent duplicate checking to allow denser packing
      
      if (canPlace) {
        // Place MICO vertically
        let yOffset = 0;
        let rotateC = random() > 0.5; // 50% chance to rotate C
        
        for (let i = 0; i < 4; i++) {
          let r = startRow + i;
          occupied[startCol][r] = true;
          let img = images[i];
          let h = lettersize;
          let w = h * (img.width / img.height);
          
          // Check if this letter should be rotated
          let isRotated = (i === 1) || (i === 2 && rotateC); // I always rotated, C 50% chance
          
          // If rotated, use half-height box, otherwise full height
          let boxHeight = isRotated ? space / 2 : space;
          
          let x = startCol * space + space / 2 + offsetX;
          let y = startRow * space + yOffset + boxHeight / 2 + offsetY;
          
           if (isRotated) {
            push();
            translate(x, y);
            rotate(HALF_PI);
            image(img, 0, 0, w, h);
            pop();
          } else {
            // Align C to the right when vertical and not rotated
            if (i === 2) {
              push();
              imageMode(CORNER);
              image(img, startCol * space + space - w + offsetX, y - h / 2, w, h);
              pop();
            } else {
              image(img, x, y, w, h);
            }
          }
          
          yOffset += boxHeight;
        }
      }
    }
  }
}

function windowResized() {
  resizeCanvas(windowWidth, windowHeight);
  drawPattern();
}

function keyPressed() {
  if (key === 's' || key === 'S') {
    // Scale factor for high-resolution export
    let scaleFactor = 4;
    let exportWidth = width * scaleFactor;
    let exportHeight = height * scaleFactor;

    // Create an offscreen graphics buffer
    let pg = createGraphics(exportWidth, exportHeight);
    pg.pixelDensity(1); // avoid double scaling on retina displays

    // Redraw the pattern at high resolution
    pg.background(255);
    pg.imageMode(CENTER);
    pg.rectMode(CENTER);

    let space = map(hardness, 0, 100, 65, 25);
    space *= scaleFactor / (width / windowWidth); // scale spacing accordingly
    let attemptNumber = floor(map(hardness, 0, 100, 300, 3500));

    let lettersize = space - 3;
    let images = [img1, img2, img3, img4];
    let gridCols = floor(exportWidth / space);
    let gridRows = floor(exportHeight / space);

    let gridWidth = gridCols * space;
    let gridHeight = gridRows * space;
    let offsetX = (exportWidth - gridWidth) / 2;
    let offsetY = (exportHeight - gridHeight) / 2;

    let occupied = [];
    for (let i = 0; i <= gridCols; i++) {
      occupied[i] = [];
      for (let j = 0; j <= gridRows; j++) {
        occupied[i][j] = false;
      }
    }

    for (let attempt = 0; attempt < attemptNumber; attempt++) {
      let isHorizontal = random() > 0.5;
      let startCol = floor(random(gridCols));
      let startRow = floor(random(gridRows));
      let canPlace = true;

      if (isHorizontal && startCol + 4 < gridCols) {
        for (let i = 0; i < 4; i++) {
          if (startCol + i >= gridCols || startRow >= gridRows || occupied[startCol + i][startRow]) {
            canPlace = false;
            break;
          }
        }
        if (canPlace) {
          let xOffset = 0;
          for (let i = 0; i < 4; i++) {
            let col = startCol + i;
            occupied[col][startRow] = true;
            let img = images[i];
            let h = lettersize;
            let w = h * (img.width / img.height);
            let boxWidth = (i === 1 || i === 2) ? space / 2 : space;
            let x = startCol * space + xOffset + boxWidth / 2 + offsetX;
            let y = startRow * space + space / 2 + offsetY;
            pg.image(img, x, y, w, h);
            xOffset += boxWidth;
          }
        }
      } else if (!isHorizontal && startRow + 4 < gridRows) {
        for (let i = 0; i < 4; i++) {
          if (startCol >= gridCols || startRow + i >= gridRows || occupied[startCol][startRow + i]) {
            canPlace = false;
            break;
          }
        }
        if (canPlace) {
          let yOffset = 0;
          let rotateC = random() > 0.5;
          for (let i = 0; i < 4; i++) {
            let r = startRow + i;
            occupied[startCol][r] = true;
            let img = images[i];
            let h = lettersize;
            let w = h * (img.width / img.height);
            let isRotated = (i === 1) || (i === 2 && rotateC);
            let boxHeight = isRotated ? space / 2 : space;
            let x = startCol * space + space / 2 + offsetX;
            let y = startRow * space + yOffset + boxHeight / 2 + offsetY;

            if (isRotated) {
              pg.push();
              pg.translate(x, y);
              pg.rotate(HALF_PI);
              pg.image(img, 0, 0, w, h);
              pg.pop();
            } else {
              if (i === 2) {
                pg.push();
                pg.imageMode(CORNER);
                pg.image(img, startCol * space + space - w + offsetX, y - h / 2, w, h);
                pg.pop();
              } else {
                pg.image(img, x, y, w, h);
              }
            }
            yOffset += boxHeight;
          }
        }
      }
    }

    // Save the high-res image
    save(pg, 'MICO_pattern.png');
  }
}
