// Command interface
interface Command {
  execute(): void;
  undo(): void;
  getDescription(): string;
}

// Receiver classes - the actual devices
class Light {
  private isOn: boolean = false;
  private brightness: number = 100;
  
  constructor(private location: string) {}
  
  turnOn(): void {
    this.isOn = true;
    console.log(`${this.location} light is now ON (brightness: ${this.brightness}%)`);
  }
  
  turnOff(): void {
    this.isOn = false;
    console.log(`${this.location} light is now OFF`);
  }
  
  setBrightness(level: number): void {
    const previousBrightness = this.brightness;
    this.brightness = Math.max(0, Math.min(100, level));
    console.log(`${this.location} light brightness changed from ${previousBrightness}% to ${this.brightness}%`);
  }
  
  getStatus(): { isOn: boolean; brightness: number } {
    return { isOn: this.isOn, brightness: this.brightness };
  }
}

class AirConditioner {
  private isOn: boolean = false;
  private temperature: number = 22;
  
  constructor(private room: string) {}
  
  turnOn(): void {
    this.isOn = true;
    console.log(`${this.room} AC is now ON (temp: ${this.temperature}°C)`);
  }
  
  turnOff(): void {
    this.isOn = false;
    console.log(`${this.room} AC is now OFF`);
  }
  
  setTemperature(temp: number): void {
    const previousTemp = this.temperature;
    this.temperature = Math.max(16, Math.min(30, temp));
    console.log(`${this.room} AC temperature changed from ${previousTemp}°C to ${this.temperature}°C`);
  }
  
  getStatus(): { isOn: boolean; temperature: number } {
    return { isOn: this.isOn, temperature: this.temperature };
  }
}

class MusicSystem {
  private isOn: boolean = false;
  private volume: number = 50;
  private currentSong: string = "No song playing";
  
  turnOn(): void {
    this.isOn = true;
    console.log(`Music system is now ON (volume: ${this.volume})`);
  }
  
  turnOff(): void {
    this.isOn = false;
    this.currentSong = "No song playing";
    console.log(`Music system is now OFF`);
  }
  
  setVolume(level: number): void {
    const previousVolume = this.volume;
    this.volume = Math.max(0, Math.min(100, level));
    console.log(`Music volume changed from ${previousVolume} to ${this.volume}`);
  }
  
  playSong(song: string): void {
    if (this.isOn) {
      this.currentSong = song;
      console.log(`Now playing: ${song}`);
    }
  }
  
  getStatus(): { isOn: boolean; volume: number; currentSong: string } {
    return { isOn: this.isOn, volume: this.volume, currentSong: this.currentSong };
  }
}

// Concrete Command classes
class LightOnCommand implements Command {
  constructor(private light: Light) {}
  
  execute(): void {
    this.light.turnOn();
  }
  
  undo(): void {
    this.light.turnOff();
  }
  
  getDescription(): string {
    return "Turn light ON";
  }
}

class LightOffCommand implements Command {
  constructor(private light: Light) {}
  
  execute(): void {
    this.light.turnOff();
  }
  
  undo(): void {
    this.light.turnOn();
  }
  
  getDescription(): string {
    return "Turn light OFF";
  }
}

class SetBrightnessCommand implements Command {
  private previousBrightness: number = 0;
  
  constructor(private light: Light, private brightness: number) {}
  
  execute(): void {
    this.previousBrightness = this.light.getStatus().brightness;
    this.light.setBrightness(this.brightness);
  }
  
  undo(): void {
    this.light.setBrightness(this.previousBrightness);
  }
  
  getDescription(): string {
    return `Set brightness to ${this.brightness}%`;
  }
}

class AcOnCommand implements Command {
  constructor(private ac: AirConditioner) {}
  
  execute(): void {
    this.ac.turnOn();
  }
  
  undo(): void {
    this.ac.turnOff();
  }
  
  getDescription(): string {
    return "Turn AC ON";
  }
}

class SetTemperatureCommand implements Command {
  private previousTemperature: number = 0;
  
  constructor(private ac: AirConditioner, private temperature: number) {}
  
  execute(): void {
    this.previousTemperature = this.ac.getStatus().temperature;
    this.ac.setTemperature(this.temperature);
  }
  
  undo(): void {
    this.ac.setTemperature(this.previousTemperature);
  }
  
  getDescription(): string {
    return `Set temperature to ${this.temperature}°C`;
  }
}

class MusicOnCommand implements Command {
  constructor(private musicSystem: MusicSystem) {}
  
  execute(): void {
    this.musicSystem.turnOn();
  }
  
  undo(): void {
    this.musicSystem.turnOff();
  }
  
  getDescription(): string {
    return "Turn music system ON";
  }
}

// Macro Command - executes multiple commands
class MacroCommand implements Command {
  constructor(private commands: Command[], private description: string) {}
  
  execute(): void {
    console.log(`\n--- Executing Macro: ${this.description} ---`);
    for (const command of this.commands) {
      command.execute();
    }
  }
  
  undo(): void {
    console.log(`\n--- Undoing Macro: ${this.description} ---`);
    // Undo in reverse order
    for (let i = this.commands.length - 1; i >= 0; i--) {
      this.commands[i].undo();
    }
  }
  
  getDescription(): string {
    return this.description;
  }
}

// Null Object Pattern for empty slots
class NoCommand implements Command {
  execute(): void {}
  undo(): void {}
  getDescription(): string {
    return "No command";
  }
}

// Invoker - Remote Control
class SmartHomeController {
  private commands: Command[] = [];
  private undoCommand: Command = new NoCommand();
  private commandHistory: Command[] = [];
  
  setCommand(slot: number, command: Command): void {
    this.commands[slot] = command;
  }
  
  pressButton(slot: number): void {
    if (this.commands[slot]) {
      console.log(`\nExecuting: ${this.commands[slot].getDescription()}`);
      this.commands[slot].execute();
      this.undoCommand = this.commands[slot];
      this.commandHistory.push(this.commands[slot]);
    }
  }
  
  pressUndo(): void {
    console.log(`\nUndoing: ${this.undoCommand.getDescription()}`);
    this.undoCommand.undo();
    this.undoCommand = new NoCommand();
  }
  
  showHistory(): void {
    console.log("\n=== Command History ===");
    this.commandHistory.forEach((cmd, index) => {
      console.log(`${index + 1}. ${cmd.getDescription()}`);
    });
  }
  
  executeScheduledCommands(commands: Command[]): void {
    console.log("\n=== Executing Scheduled Commands ===");
    commands.forEach(cmd => {
      console.log(`Scheduled: ${cmd.getDescription()}`);
      cmd.execute();
      this.commandHistory.push(cmd);
    });
  }
}

// Usage example
console.log("=== Smart Home Automation System ===");

// Create devices (receivers)
const livingRoomLight = new Light("Living Room");
const bedroomLight = new Light("Bedroom");
const livingRoomAC = new AirConditioner("Living Room");
const musicSystem = new MusicSystem();

// Create commands
const livingRoomLightOn = new LightOnCommand(livingRoomLight);
const livingRoomLightOff = new LightOffCommand(livingRoomLight);
const dimLivingRoomLight = new SetBrightnessCommand(livingRoomLight, 30);
const bedroomLightOn = new LightOnCommand(bedroomLight);
const acOn = new AcOnCommand(livingRoomAC);
const setCoolTemp = new SetTemperatureCommand(livingRoomAC, 20);
const musicOn = new MusicOnCommand(musicSystem);

// Create macro commands
const movieNightMacro = new MacroCommand([
  livingRoomLightOff,
  bedroomLightOn,
  dimLivingRoomLight,
  acOn,
  setCoolTemp,
  musicOn
], "Movie Night Mode");

const goodMorningMacro = new MacroCommand([
  livingRoomLightOn,
  bedroomLightOn,
  new SetTemperatureCommand(livingRoomAC, 24),
  musicOn
], "Good Morning Routine");

// Set up remote control
const remote = new SmartHomeController();
remote.setCommand(0, livingRoomLightOn);
remote.setCommand(1, livingRoomLightOff);
remote.setCommand(2, movieNightMacro);
remote.setCommand(3, goodMorningMacro);
remote.setCommand(4, dimLivingRoomLight);

// Use the remote control
console.log("\n--- Using Remote Control ---");
remote.pressButton(0); // Turn on living room light
remote.pressButton(4); // Dim the light
remote.pressUndo(); // Undo dim operation

console.log("\n--- Movie Night Scenario ---");
remote.pressButton(2); // Execute movie night macro
remote.pressUndo(); // Undo entire macro

console.log("\n--- Good Morning Routine ---");
remote.pressButton(3); // Execute good morning macro

// Show command history
remote.showHistory();

// Scheduled commands example
const scheduledCommands = [
  new LightOffCommand(livingRoomLight),
  new LightOffCommand(bedroomLight),
  new SetTemperatureCommand(livingRoomAC, 26)
];

remote.executeScheduledCommands(scheduledCommands);