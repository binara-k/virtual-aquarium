import {
  ChangeDetectorRef,
  Component,
  OnDestroy,
  OnInit
} from '@angular/core';

interface Fish {
  id: number;
  x: number;
  y: number;
  direction: number;
  targetX: number;
  targetY: number;
  velocityX: number;
  velocityY: number;
  speed: number;
  color1: string;
  color2: string;
  mouthOpen: boolean;
}

@Component({
  selector: 'app-root',
  imports: [],
  templateUrl: './app.html',
  styleUrl: './app.css'
})
export class App implements OnInit, OnDestroy {

  // =========================
  // FISHES
  // =========================

  fishes: Fish[] = [
    {
      id: 1,
      x: 50,
      y: 150,
      direction: 1,
      targetX: 400,
      targetY: 150,
      velocityX: 1,
      velocityY: 0,
      speed: 2,
      color1: '#ff9f1c',
      color2: '#ff6b35',
      mouthOpen: false
    },
    {
      id: 2,
      x: 500,
      y: 260,
      direction: -1,
      targetX: 250,
      targetY: 220,
      velocityX: -1,
      velocityY: 0,
      speed: 1.7,
      color1: '#38bdf8',
      color2: '#2563eb',
      mouthOpen: false
    }
  ];


  // =========================
  // FOOD
  // =========================

  foodVisible = false;

  foodX = 400;
  foodY = 20;

  feedingFish: Fish | null = null;


  // =========================
  // TIMERS
  // =========================

  private fishTimer:
    ReturnType<typeof setInterval> | undefined;

  private foodTimer:
    ReturnType<typeof setInterval> | undefined;


  constructor(
    private cdr: ChangeDetectorRef
  ) {}


  // =========================
  // START
  // =========================

  ngOnInit(): void {

    for (const fish of this.fishes) {
      this.chooseNewTarget(fish);
    }

    this.fishTimer = setInterval(() => {

      this.moveAllFish();

      this.cdr.detectChanges();

    }, 30);
  }


  // =========================
  // MOVE ALL FISH
  // =========================

  moveAllFish(): void {

    for (const fish of this.fishes) {

      if (
        this.foodVisible &&
        this.feedingFish === fish
      ) {

        this.moveTowardFood(fish);

      } else {

        this.moveNormally(fish);
      }
    }
  }


  // =========================
  // NORMAL SWIMMING
  // =========================

  moveNormally(fish: Fish): void {

    const dx =
      fish.targetX - fish.x;

    const dy =
      fish.targetY - fish.y;

    const distance =
      Math.sqrt(
        dx * dx +
        dy * dy
      );


    if (distance < 25) {

      this.chooseNewTarget(fish);

      return;
    }


    const desiredVelocityX =
      (dx / distance) *
      fish.speed;

    const desiredVelocityY =
      (dy / distance) *
      fish.speed;


    fish.velocityX +=
      (
        desiredVelocityX -
        fish.velocityX
      ) * 0.03;

    fish.velocityY +=
      (
        desiredVelocityY -
        fish.velocityY
      ) * 0.03;


    fish.x +=
      fish.velocityX;

    fish.y +=
      fish.velocityY;


    if (fish.velocityX > 0.2) {
      fish.direction = 1;
    }

    if (fish.velocityX < -0.2) {
      fish.direction = -1;
    }


    this.keepFishInside(fish);
  }


  // =========================
  // MOVE TOWARD FOOD
  // =========================

  moveTowardFood(fish: Fish): void {

    const fishCenterX =
      fish.x + 50;


    // Face food
    if (
      this.foodX >
      fishCenterX + 5
    ) {

      fish.direction = 1;

    } else if (
      this.foodX <
      fishCenterX - 5
    ) {

      fish.direction = -1;
    }


    // =========================
    // MOUTH POSITION
    // =========================

    let mouthX: number;


    if (fish.direction === 1) {

      mouthX =
        fish.x + 94;

    } else {

      mouthX =
        fish.x + 6;
    }


    const mouthY =
      fish.y + 30;


    // =========================
    // DISTANCE TO FOOD
    // =========================

    const dx =
      this.foodX - mouthX;

    const dy =
      this.foodY - mouthY;

    const distance =
      Math.sqrt(
        dx * dx +
        dy * dy
      );


    // =========================
    // OPEN MOUTH
    // =========================

    fish.mouthOpen =
      distance < 55;


    // =========================
    // EAT FOOD
    // =========================

    if (distance < 12) {

      this.eatFood(fish);

      return;
    }


    // =========================
    // CHASE FOOD
    // =========================

    const chaseSpeed =
      fish.speed + 0.7;


    const desiredVelocityX =
      (dx / distance) *
      chaseSpeed;

    const desiredVelocityY =
      (dy / distance) *
      chaseSpeed;


    fish.velocityX +=
      (
        desiredVelocityX -
        fish.velocityX
      ) * 0.08;

    fish.velocityY +=
      (
        desiredVelocityY -
        fish.velocityY
      ) * 0.08;


    fish.x +=
      fish.velocityX;

    fish.y +=
      fish.velocityY;


    this.keepFishInside(fish);
  }


  // =========================
  // KEEP FISH INSIDE
  // =========================

  keepFishInside(fish: Fish): void {

    if (fish.x < 10) {
      fish.x = 10;
    }

    if (fish.x > 740) {
      fish.x = 740;
    }

    if (fish.y < 20) {
      fish.y = 20;
    }

    if (fish.y > 350) {
      fish.y = 350;
    }
  }


  // =========================
  // RANDOM TARGET
  // =========================

  chooseNewTarget(
    fish: Fish
  ): void {

    fish.targetX =
      50 +
      Math.random() * 680;

    fish.targetY =
      50 +
      Math.random() * 280;
  }


  // =========================
  // ADD FISH
  // =========================

  addFish(): void {

    const colors = [

      ['#ff9f1c', '#ff6b35'],

      ['#38bdf8', '#2563eb'],

      ['#a855f7', '#7e22ce'],

      ['#f472b6', '#db2777'],

      ['#facc15', '#eab308'],

      ['#34d399', '#059669']
    ];


    const randomColor =
      colors[
        Math.floor(
          Math.random() *
          colors.length
        )
      ];


    const direction =
      Math.random() > 0.5
        ? 1
        : -1;


    const newFish: Fish = {

      id: Date.now(),

      x:
        100 +
        Math.random() * 550,

      y:
        80 +
        Math.random() * 250,

      direction: direction,

      targetX:
        100 +
        Math.random() * 550,

      targetY:
        80 +
        Math.random() * 250,

      velocityX:
        direction,

      velocityY: 0,

      speed:
        1.5 +
        Math.random() * 0.8,

      color1:
        randomColor[0],

      color2:
        randomColor[1],

      mouthOpen: false
    };


    this.fishes.push(
      newFish
    );


    this.chooseNewTarget(
      newFish
    );
  }


  // =========================
  // FEED FISH
  // =========================

  feedFish(): void {

    // Close all mouths
    for (const fish of this.fishes) {

      fish.mouthOpen = false;
    }


    // Stop old food timer
    if (this.foodTimer) {

      clearInterval(
        this.foodTimer
      );

      this.foodTimer =
        undefined;
    }


    // New food position
    this.foodX =
      100 +
      Math.random() * 600;

    this.foodY = 20;

    this.foodVisible = true;


    // Find closest fish
    this.feedingFish =
      this.findClosestFish();


    // Food falls
    this.foodTimer =
      setInterval(() => {

        this.foodY += 1.3;


        if (
          this.foodY >= 400
        ) {

          this.foodY = 400;


          if (this.foodTimer) {

            clearInterval(
              this.foodTimer
            );

            this.foodTimer =
              undefined;
          }
        }


        this.cdr.detectChanges();

      }, 30);
  }


  // =========================
  // FIND CLOSEST FISH
  // =========================

  findClosestFish(): Fish {

    let closestFish =
      this.fishes[0];

    let closestDistance =
      Infinity;


    for (const fish of this.fishes) {

      const centerX =
        fish.x + 50;

      const centerY =
        fish.y + 25;


      const dx =
        this.foodX -
        centerX;

      const dy =
        this.foodY -
        centerY;


      const distance =
        Math.sqrt(
          dx * dx +
          dy * dy
        );


      if (
        distance <
        closestDistance
      ) {

        closestDistance =
          distance;

        closestFish =
          fish;
      }
    }


    return closestFish;
  }


  // =========================
  // EAT FOOD
  // =========================

  eatFood(fish: Fish): void {

    // Hide food
    this.foodVisible = false;


    // Stop food timer
    if (this.foodTimer) {

      clearInterval(
        this.foodTimer
      );

      this.foodTimer =
        undefined;
    }


    // Keep mouth open briefly
    fish.mouthOpen = true;


    this.feedingFish = null;


    this.chooseNewTarget(
      fish
    );


    // Close mouth after eating
    setTimeout(() => {

      fish.mouthOpen = false;

      this.cdr.detectChanges();

    }, 300);
  }


  // =========================
  // CLEAN UP
  // =========================

  ngOnDestroy(): void {

    if (this.fishTimer) {

      clearInterval(
        this.fishTimer
      );
    }


    if (this.foodTimer) {

      clearInterval(
        this.foodTimer
      );
    }
  }
}