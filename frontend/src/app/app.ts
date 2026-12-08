
import {
  ChangeDetectorRef,
  Component,
  OnDestroy,
  OnInit
} from '@angular/core';

type FishSpecies =
  | 'goldfish'
  | 'angelfish'
  | 'tropical'
  | 'clownfish';

type AquariumTheme =
  | 'ocean'
  | 'sunset'
  | 'fantasy';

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
  standalone: true,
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

  aquariumTheme: AquariumTheme = 'ocean';

  foodVisible = false;
  foodX = 400;
  foodY = 20;

  feedingFish: Fish | null = null;

  private nextFishId = 3;

  private fishTimer:
    ReturnType<typeof setInterval> | undefined;

  private foodTimer:
    ReturnType<typeof setInterval> | undefined;

  private mouthTimer:
    ReturnType<typeof setTimeout> | undefined;

  constructor(private cdr: ChangeDetectorRef) {}

  ngOnInit(): void {
    this.fishes.forEach(fish => {
      this.chooseNewTarget(fish);
    });

    this.fishTimer = setInterval(() => {
      this.moveAllFish();
      this.cdr.detectChanges();
    }, 30);
  }

  // Change aquarium theme
  onThemeChange(event: Event): void {
    const value = (
      event.target as HTMLSelectElement
    ).value;

    if (
      value === 'ocean' ||
      value === 'sunset' ||
      value === 'fantasy'
    ) {
      this.aquariumTheme = value;
    }
  }

  // Change selected fish species
  onSpeciesChange(event: Event): void {
    const value = (
      event.target as HTMLSelectElement
    ).value;

    const validSpecies: FishSpecies[] = [
      'goldfish',
      'angelfish',
      'tropical',
      'clownfish'
    ];

    if (validSpecies.includes(value as FishSpecies)) {
      this.selectedSpecies = value as FishSpecies;

      const defaultColors: Record<FishSpecies, string> = {
        goldfish: '#ff9f1c',
        angelfish: '#60a5fa',
        tropical: '#a855f7',
        clownfish: '#ff8a22'
      };

      this.selectedColor =
        defaultColors[this.selectedSpecies];
    }
  }

  // Change selected fish colour
  onColorChange(event: Event): void {
    this.selectedColor = (
      event.target as HTMLInputElement
    ).value;
  }

  // Move all fish
  moveAllFish(): void {
    this.fishes.forEach(fish => {
      if (this.feedingFish?.id === fish.id) {
        this.moveTowardFood(fish);
      } else {
        this.moveNormally(fish);
      }
    });
  }

  // Normal swimming movement
  moveNormally(fish: Fish): void {
    const dx = fish.targetX - fish.x;
    const dy = fish.targetY - fish.y;

    const distance = Math.sqrt(dx * dx + dy * dy);

    if (distance < 8) {
      this.chooseNewTarget(fish);
      return;
    }

    const desiredVelocityX =
      (dx / distance) * fish.speed;

    const desiredVelocityY =
      (dy / distance) * fish.speed;

    fish.velocityX +=
      (desiredVelocityX - fish.velocityX) * 0.04;

    fish.velocityY +=
      (desiredVelocityY - fish.velocityY) * 0.04;

    fish.x += fish.velocityX;
    fish.y += fish.velocityY;

    if (fish.velocityX > 0.1) {
      fish.direction = 1;
    } else if (fish.velocityX < -0.1) {
      fish.direction = -1;
    }

    this.keepFishInside(fish);
  }

  // Move fish toward food
  moveTowardFood(fish: Fish): void {
    const fishCenterX = fish.x + 52;

    if (this.foodX + 5.5 > fishCenterX + 5) {
      fish.direction = 1;
    } else if (this.foodX + 5.5 < fishCenterX - 5) {
      fish.direction = -1;
    }

    const mouthX = fish.direction === 1
      ? fish.x + 89.5
      : fish.x + 15.5;

    const mouthY = fish.y + 44.5;

    const foodCenterX = this.foodX + 5.5;
    const foodCenterY = this.foodY + 5.5;

    const dx = foodCenterX - mouthX;
    const dy = foodCenterY - mouthY;

    const distance = Math.sqrt(dx * dx + dy * dy);

    fish.mouthOpen = distance < 35;

    if (distance <= 12) {
      this.eatFood(fish);
      return;
    }

    const chaseSpeed = fish.speed + 0.7;

    const desiredVelocityX =
      (dx / distance) * chaseSpeed;

    const desiredVelocityY =
      (dy / distance) * chaseSpeed;

    fish.velocityX +=
      (desiredVelocityX - fish.velocityX) * 0.08;

    fish.velocityY +=
      (desiredVelocityY - fish.velocityY) * 0.08;

    fish.x += fish.velocityX;
    fish.y += fish.velocityY;

    this.keepFishInside(fish);
  }

  // Keep fish inside aquarium
  keepFishInside(fish: Fish): void {
    fish.x = Math.max(10, Math.min(740, fish.x));
    fish.y = Math.max(20, Math.min(350, fish.y));
  }

  // Select a new swimming destination
  chooseNewTarget(fish: Fish): void {
    fish.targetX = 30 + Math.random() * 680;
    fish.targetY = 30 + Math.random() * 300;
  }

  // Add a new fish
  addFish(): void {
    const newFish: Fish = {
      id: this.nextFishId++,
      species: this.selectedSpecies,
      x: 50 + Math.random() * 600,
      y: 50 + Math.random() * 250,
      direction: Math.random() > 0.5 ? 1 : -1,
      targetX: 400,
      targetY: 200,
      velocityX: 0,
      velocityY: 0,
      speed: 1.5 + Math.random() * 0.8,
      color1: this.selectedColor,
      color2: this.adjustColor(this.selectedColor, -35),
      mouthOpen: false
    };

    this.fishes.push(newFish);
    this.chooseNewTarget(newFish);
  }

  // Adjust colour brightness
  adjustColor(color: string, amount: number): string {
    const hex = color.replace('#', '');

    const num = parseInt(hex, 16);

    let red = (num >> 16) + amount;
    let green = ((num >> 8) & 0x00ff) + amount;
    let blue = (num & 0x0000ff) + amount;

    red = Math.max(0, Math.min(255, red));
    green = Math.max(0, Math.min(255, green));
    blue = Math.max(0, Math.min(255, blue));

    return '#' +
      (
        (red << 16) |
        (green << 8) |
        blue
      ).toString(16).padStart(6, '0');
  }

  // Remove the most recently added fish
  removeFish(): void {
    if (this.fishes.length <= 1) {
      return;
    }

    const removedFish = this.fishes.pop();

    if (
      removedFish &&
      this.feedingFish?.id === removedFish.id
    ) {
      this.cancelFeeding();
    }
  }

  // Cancel feeding activity
  cancelFeeding(): void {
    this.foodVisible = false;

    if (this.foodTimer) {
      clearInterval(this.foodTimer);
      this.foodTimer = undefined;
    }

    if (this.mouthTimer) {
      clearTimeout(this.mouthTimer);
      this.mouthTimer = undefined;
    }

    this.fishes.forEach(fish => {
      fish.mouthOpen = false;
    });

    this.feedingFish = null;
  }

  // Drop food into the aquarium
  feedFish(): void {
    if (this.fishes.length === 0) {
      return;
    }

    this.cancelFeeding();

    this.foodX = 50 + Math.random() * 650;
    this.foodY = 20;
    this.foodVisible = true;

    this.feedingFish = this.findClosestFish();

    this.foodTimer = setInterval(() => {
      this.foodY += 1.3;

      if (this.foodY > 380) {
        this.cancelFeeding();
      }

      this.cdr.detectChanges();
    }, 30);
  }

  // Find the closest fish to food
  findClosestFish(): Fish {
    let closestFish = this.fishes[0];
    let shortestDistance = Infinity;

    this.fishes.forEach(fish => {
      const fishCenterX = fish.x + 52;
      const fishCenterY = fish.y + 31;

      const foodCenterX = this.foodX + 5.5;
      const foodCenterY = this.foodY + 5.5;

      const dx = foodCenterX - fishCenterX;
      const dy = foodCenterY - fishCenterY;

      const distance = Math.sqrt(dx * dx + dy * dy);

      if (distance < shortestDistance) {
        shortestDistance = distance;
        closestFish = fish;
      }
    });

    return closestFish;
  }

  // Fish eats food
  eatFood(fish: Fish): void {
    this.foodVisible = false;

    if (this.foodTimer) {
      clearInterval(this.foodTimer);
      this.foodTimer = undefined;
    }

    fish.mouthOpen = true;

    if (this.mouthTimer) {
      clearTimeout(this.mouthTimer);
    }

    this.mouthTimer = setTimeout(() => {
      fish.mouthOpen = false;
      this.feedingFish = null;
      this.chooseNewTarget(fish);
      this.cdr.detectChanges();
    }, 500);
  }

  // Clean up timers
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
