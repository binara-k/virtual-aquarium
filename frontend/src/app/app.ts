
import {
  ChangeDetectorRef,
  Component,
  OnDestroy,
  OnInit
} from '@angular/core';
import { CommonModule } from '@angular/common';

type FishSpecies =
  | 'goldfish'
  | 'angelfish'
  | 'tropical'
  | 'clownfish';

type AquariumTheme = 'ocean' | 'sunset' | 'fantasy';

interface Fish {
  id: number;
  name: string;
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
  imports: [CommonModule],
  templateUrl: './app.html',
  styleUrl: './app.css'
})
export class App implements OnInit, OnDestroy {

  fishes: Fish[] = [];

  selectedFishId: number | null = null;
  fishNameInput = '';

  selectedSpecies: FishSpecies = 'goldfish';
  selectedColor = '#ff9f1c';
  aquariumTheme: AquariumTheme = 'ocean';

  foodVisible = false;
  foodX = 400;
  foodY = 20;
  feedingFish: Fish | null = null;

  showResetConfirmation = false;

  private nextFishId = 1;

  private fishTimer:
    ReturnType<typeof setInterval> | undefined;

  private foodTimer:
    ReturnType<typeof setInterval> | undefined;

  private mouthTimer:
    ReturnType<typeof setTimeout> | undefined;

  // Fish and sand dimensions from the aquarium CSS
  private readonly fishHeight = 85;
  private readonly sandHeight = 27;
  private readonly sandGap = 5;

  constructor(private cdr: ChangeDetectorRef) {}

  get selectedFish(): Fish | undefined {
    return this.fishes.find(
      fish => fish.id === this.selectedFishId
    );
  }

  ngOnInit(): void {
    this.fishTimer = setInterval(() => {
      this.moveAllFish();
      this.cdr.detectChanges();
    }, 30);
  }

  // Calculate the maximum safe swimming position
  private getMaxFishY(): number {
    const aquarium = document.querySelector<HTMLElement>('.aquarium');

    // Fallback height if the aquarium is not yet available
    const tankHeight = aquarium?.clientHeight ?? 430;

    const maxY =
      tankHeight -
      this.fishHeight -
      this.sandHeight -
      this.sandGap;

    return Math.max(20, maxY);
  }

  selectFish(fish: Fish): void {
    this.selectedFishId = fish.id;
    this.updateNameInput();
  }

  clearSelection(): void {
    this.selectedFishId = null;
    this.fishNameInput = '';
  }

  updateNameInput(): void {
    this.fishNameInput = this.selectedFish?.name ?? '';
  }

  onFishNameChange(event: Event): void {
    this.fishNameInput = (
      event.target as HTMLInputElement
    ).value;
  }

  renameSelectedFish(): void {
    const fish = this.selectedFish;
    const newName = this.fishNameInput.trim();

    if (!fish || !newName) return;

    fish.name = newName.slice(0, 20);
    this.fishNameInput = fish.name;
  }

  onSpeedChange(event: Event): void {
    const fish = this.selectedFish;

    if (!fish) return;

    const speed = Number(
      (event.target as HTMLInputElement).value
    );

    fish.speed = Math.max(0.5, Math.min(5, speed));
  }

  onThemeChange(event: Event): void {
    const value = (event.target as HTMLSelectElement).value;

    if (
      value === 'ocean' ||
      value === 'sunset' ||
      value === 'fantasy'
    ) {
      this.aquariumTheme = value;
    }
  }

  onSpeciesChange(event: Event): void {
    const value = (event.target as HTMLSelectElement).value;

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

      this.selectedColor = defaultColors[this.selectedSpecies];
    }
  }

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

  // Normal swimming
  moveNormally(fish: Fish): void {
    const dx = fish.targetX - fish.x;
    const dy = fish.targetY - fish.y;

    const distance = Math.sqrt(dx * dx + dy * dy);

    if (distance < 8) {
      this.chooseNewTarget(fish);
      return;
    }

    const desiredVelocityX = (dx / distance) * fish.speed;
    const desiredVelocityY = (dy / distance) * fish.speed;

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

  // Chase food using the mouth position
  moveTowardFood(fish: Fish): void {
    const foodCenterX = this.foodX + 5.5;
    const foodCenterY = this.foodY + 5.5;

    const fishCenterX = fish.x + 52.5;

    if (foodCenterX > fishCenterX + 5) {
      fish.direction = 1;
    } else if (foodCenterX < fishCenterX - 5) {
      fish.direction = -1;
    }

    const mouthX = fish.direction === 1
      ? fish.x + 99
      : fish.x + 6;

    const mouthY = fish.y + 46;

    const dx = foodCenterX - mouthX;
    const dy = foodCenterY - mouthY;

    const distance = Math.sqrt(dx * dx + dy * dy);

    fish.mouthOpen = distance < 30;

    if (distance <= 11) {
      this.eatFood(fish);
      return;
    }

    const chaseSpeed = fish.speed + 0.7;

    const desiredVelocityX = (dx / distance) * chaseSpeed;
    const desiredVelocityY = (dy / distance) * chaseSpeed;

    fish.velocityX +=
      (desiredVelocityX - fish.velocityX) * 0.08;

    fish.velocityY +=
      (desiredVelocityY - fish.velocityY) * 0.08;

    fish.x += fish.velocityX;
    fish.y += fish.velocityY;

    this.keepFishInside(fish);
  }

  // Keep fish inside the visible aquarium area
  keepFishInside(fish: Fish): void {
    fish.x = Math.max(10, Math.min(740, fish.x));

    const maxY = this.getMaxFishY();

    fish.y = Math.max(20, Math.min(maxY, fish.y));
  }

  // Generate new swimming targets
  chooseNewTarget(fish: Fish): void {
    fish.targetX = 30 + Math.random() * 680;

    const maxY = this.getMaxFishY();

    // Most targets are selected from the lower swimming area
    const lowerAreaStart = 20 + (maxY - 20) * 0.55;

    if (Math.random() < 0.70) {
      fish.targetY =
        lowerAreaStart +
        Math.random() * (maxY - lowerAreaStart);
    } else {
      // Occasionally swim through the entire aquarium
      fish.targetY =
        20 + Math.random() * (maxY - 20);
    }
  }

  // Add a new fish
  addFish(): void {
    const newId = this.nextFishId++;
    const maxY = this.getMaxFishY();

    const newFish: Fish = {
      id: newId,
      name: `${this.getSpeciesName(this.selectedSpecies)} ${newId}`,
      species: this.selectedSpecies,
      x: 50 + Math.random() * 600,
      y: 20 + Math.random() * (maxY - 20),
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
    this.selectFish(newFish);
  }

  getSpeciesName(species: FishSpecies): string {
    const names: Record<FishSpecies, string> = {
      goldfish: 'Goldfish',
      angelfish: 'Angelfish',
      tropical: 'Tropical Fish',
      clownfish: 'Clownfish'
    };

    return names[species];
  }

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
      ((red << 16) | (green << 8) | blue)
        .toString(16)
        .padStart(6, '0');
  }

  // Remove selected fish
  removeFish(): void {
    const fish = this.selectedFish;

    if (!fish) return;

    if (this.feedingFish?.id === fish.id) {
      this.cancelFeeding();
    }

    this.fishes = this.fishes.filter(
      item => item.id !== fish.id
    );

    this.clearSelection();
  }

  // Open reset confirmation
  requestReset(): void {
    this.showResetConfirmation = true;
  }

  // Cancel reset
  cancelReset(): void {
    this.showResetConfirmation = false;
  }

  // Confirm and reset the aquarium
  confirmReset(): void {
    this.showResetConfirmation = false;
    this.resetTank();
  }

  // Reset the aquarium
  resetTank(): void {
    this.cancelFeeding();

    this.fishes = [];
    this.selectedFishId = null;
    this.fishNameInput = '';
    this.nextFishId = 1;

    this.cdr.detectChanges();
  }

  // Cancel food animation and feeding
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
    if (this.fishes.length === 0) return;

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

  // Find the closest fish to the food
  findClosestFish(): Fish {
    let closestFish = this.fishes[0];
    let shortestDistance = Infinity;

    this.fishes.forEach(fish => {
      const fishCenterX = fish.x + 52.5;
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

  // Fish eats the food and resumes swimming
  eatFood(fish: Fish): void {
    this.foodVisible = false;

    if (this.foodTimer) {
      clearInterval(this.foodTimer);
      this.foodTimer = undefined;
    }

    this.feedingFish = null;

    fish.mouthOpen = true;

    this.chooseNewTarget(fish);

    fish.velocityX = 0;
    fish.velocityY = 0;

    if (this.mouthTimer) {
      clearTimeout(this.mouthTimer);
    }

    this.mouthTimer = setTimeout(() => {
      fish.mouthOpen = false;
      this.mouthTimer = undefined;
      this.cdr.detectChanges();
    }, 500);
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
