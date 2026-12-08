
import {
  ChangeDetectorRef,
  Component,
  OnDestroy,
  OnInit
} from '@angular/core';

type FishSpecies = 'goldfish' | 'angelfish' | 'tropical' | 'clownfish';

interface Fish {
  id: number;
  species: FishSpecies;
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

  fishes: Fish[] = [
    {
      id: 1,
      species: 'goldfish',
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
      species: 'tropical',
      x: 500,
      y: 260,
      direction: -1,
      targetX: 250,
      targetY: 220,
      velocityX: -1,
      velocityY: 0,
      speed: 1.7,
      color1: '#a855f7',
      color2: '#7e22ce',
      mouthOpen: false
    }
  ];

  selectedSpecies: FishSpecies = 'goldfish';
  selectedColor = '#ff9f1c';

  foodVisible = false;
  foodX = 400;
  foodY = 20;

  feedingFish: Fish | null = null;

  private nextFishId = 3;

  private fishTimer: ReturnType<typeof setInterval> | undefined;
  private foodTimer: ReturnType<typeof setInterval> | undefined;
  private mouthTimer: ReturnType<typeof setTimeout> | undefined;

  constructor(private cdr: ChangeDetectorRef) {}

  ngOnInit(): void {
    for (const fish of this.fishes) {
      this.chooseNewTarget(fish);
    }

    this.fishTimer = setInterval(() => {
      this.moveAllFish();
      this.cdr.detectChanges();
    }, 30);
  }

  onSpeciesChange(event: Event): void {
    const value = (event.target as HTMLSelectElement).value;

    if (
      value === 'goldfish' ||
      value === 'angelfish' ||
      value === 'tropical' ||
      value === 'clownfish'
    ) {
      this.selectedSpecies = value;

      const defaultColors: Record<FishSpecies, string> = {
        goldfish: '#ff9f1c',
        angelfish: '#60a5fa',
        tropical: '#a855f7',
        clownfish: '#ff8a22'
      };

      this.selectedColor = defaultColors[value];
    }
  }

  onColorChange(event: Event): void {
    this.selectedColor = (event.target as HTMLInputElement).value;
  }

  moveAllFish(): void {
    for (const fish of this.fishes) {
      if (this.foodVisible && this.feedingFish === fish) {
        this.moveTowardFood(fish);
      } else {
        this.moveNormally(fish);
      }
    }
  }

  moveNormally(fish: Fish): void {
    const dx = fish.targetX - fish.x;
    const dy = fish.targetY - fish.y;
    const distance = Math.sqrt(dx * dx + dy * dy);

    if (distance < 25) {
      this.chooseNewTarget(fish);
      return;
    }

    const desiredVelocityX = (dx / distance) * fish.speed;
    const desiredVelocityY = (dy / distance) * fish.speed;

    fish.velocityX += (desiredVelocityX - fish.velocityX) * 0.03;
    fish.velocityY += (desiredVelocityY - fish.velocityY) * 0.03;

    fish.x += fish.velocityX;
    fish.y += fish.velocityY;

    if (fish.velocityX > 0.2) {
      fish.direction = 1;
    }

    if (fish.velocityX < -0.2) {
      fish.direction = -1;
    }

    this.keepFishInside(fish);
  }

  // Corrected food chasing and mouth detection
  moveTowardFood(fish: Fish): void {

    const fishCenterX = fish.x + 52;

    if (this.foodX + 5.5 > fishCenterX + 5) {
      fish.direction = 1;
    } else if (this.foodX + 5.5 < fishCenterX - 5) {
      fish.direction = -1;
    }

    // Actual mouth position, including the fish's horizontal flip
    const mouthX = fish.direction === 1
      ? fish.x + 89.5
      : fish.x + 15.5;

    const mouthY = fish.y + 44.5;

    // Food center
    const foodCenterX = this.foodX + 5.5;
    const foodCenterY = this.foodY + 5.5;

    const dx = foodCenterX - mouthX;
    const dy = foodCenterY - mouthY;

    const distance = Math.sqrt(dx * dx + dy * dy);

    // Open the mouth only when food gets close
    fish.mouthOpen = distance < 35;

    // Eat only when food actually reaches the mouth
    if (distance <= 12) {
      this.eatFood(fish);
      return;
    }

    // Move towards the food
    const chaseSpeed = fish.speed + 0.7;

    const desiredVelocityX = (dx / distance) * chaseSpeed;
    const desiredVelocityY = (dy / distance) * chaseSpeed;

    fish.velocityX += (desiredVelocityX - fish.velocityX) * 0.08;
    fish.velocityY += (desiredVelocityY - fish.velocityY) * 0.08;

    fish.x += fish.velocityX;
    fish.y += fish.velocityY;

    this.keepFishInside(fish);
  }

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

  chooseNewTarget(fish: Fish): void {
    fish.targetX = 50 + Math.random() * 680;
    fish.targetY = 50 + Math.random() * 280;
  }

  addFish(): void {
    const color2 = this.adjustColor(this.selectedColor, -35);
    const direction = Math.random() > 0.5 ? 1 : -1;

    const newFish: Fish = {
      id: this.nextFishId++,
      species: this.selectedSpecies,
      x: 100 + Math.random() * 550,
      y: 80 + Math.random() * 250,
      direction,
      targetX: 100 + Math.random() * 550,
      targetY: 80 + Math.random() * 250,
      velocityX: direction,
      velocityY: 0,
      speed: 1.5 + Math.random() * 0.8,
      color1: this.selectedColor,
      color2,
      mouthOpen: false
    };

    this.fishes.push(newFish);
    this.chooseNewTarget(newFish);
  }

  adjustColor(color: string, amount: number): string {
    const hex = color.replace('#', '');

    const red = Math.max(
      0,
      Math.min(255, parseInt(hex.substring(0, 2), 16) + amount)
    );

    const green = Math.max(
      0,
      Math.min(255, parseInt(hex.substring(2, 4), 16) + amount)
    );

    const blue = Math.max(
      0,
      Math.min(255, parseInt(hex.substring(4, 6), 16) + amount)
    );

    return '#' +
      red.toString(16).padStart(2, '0') +
      green.toString(16).padStart(2, '0') +
      blue.toString(16).padStart(2, '0');
  }

  removeFish(): void {
    if (this.fishes.length <= 1) {
      return;
    }

    const removedFish = this.fishes[this.fishes.length - 1];

    if (this.feedingFish === removedFish) {
      this.cancelFeeding();
    }

    this.fishes.pop();
    this.cdr.detectChanges();
  }

  cancelFeeding(): void {
    this.foodVisible = false;
    this.feedingFish = null;

    if (this.foodTimer) {
      clearInterval(this.foodTimer);
      this.foodTimer = undefined;
    }

    if (this.mouthTimer) {
      clearTimeout(this.mouthTimer);
      this.mouthTimer = undefined;
    }

    for (const fish of this.fishes) {
      fish.mouthOpen = false;
    }
  }

  feedFish(): void {
    if (this.fishes.length === 0) {
      return;
    }

    for (const fish of this.fishes) {
      fish.mouthOpen = false;
    }

    if (this.foodTimer) {
      clearInterval(this.foodTimer);
      this.foodTimer = undefined;
    }

    if (this.mouthTimer) {
      clearTimeout(this.mouthTimer);
      this.mouthTimer = undefined;
    }

    this.foodX = 100 + Math.random() * 600;
    this.foodY = 20;
    this.foodVisible = true;

    this.feedingFish = this.findClosestFish();

    this.foodTimer = setInterval(() => {
      this.foodY += 1.3;

      if (this.foodY >= 400) {
        this.foodY = 400;

        if (this.foodTimer) {
          clearInterval(this.foodTimer);
          this.foodTimer = undefined;
        }
      }

      this.cdr.detectChanges();
    }, 30);
  }

  findClosestFish(): Fish {
    let closestFish = this.fishes[0];
    let closestDistance = Infinity;

    for (const fish of this.fishes) {
      const centerX = fish.x + 52;
      const centerY = fish.y + 31;

      const dx = this.foodX + 5.5 - centerX;
      const dy = this.foodY + 5.5 - centerY;

      const distance = Math.sqrt(dx * dx + dy * dy);

      if (distance < closestDistance) {
        closestDistance = distance;
        closestFish = fish;
      }
    }

    return closestFish;
  }

  eatFood(fish: Fish): void {
    this.foodVisible = false;

    if (this.foodTimer) {
      clearInterval(this.foodTimer);
      this.foodTimer = undefined;
    }

    fish.mouthOpen = true;
    this.feedingFish = null;

    this.chooseNewTarget(fish);

    if (this.mouthTimer) {
      clearTimeout(this.mouthTimer);
    }

    this.mouthTimer = setTimeout(() => {
      fish.mouthOpen = false;
      this.mouthTimer = undefined;
      this.cdr.detectChanges();
    }, 300);
  }

  ngOnDestroy(): void {
    if (this.fishTimer) {
      clearInterval(this.fishTimer);
    }

    if (this.foodTimer) {
      clearInterval(this.foodTimer);
    }

    if (this.mouthTimer) {
      clearTimeout(this.mouthTimer);
    }
  }
}
