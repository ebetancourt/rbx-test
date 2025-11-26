import { Players, TweenService, Workspace } from "@rbxts/services";

const checkpoints = new Map<Player, CFrame>();

function makePart(name: string, size: Vector3, cframe: CFrame, color?: Color3, canCollide = true) {
  const p = new Instance("Part");
  p.Name = name;
  p.Size = size;
  p.CFrame = cframe;
  p.Anchored = true;
  p.CanCollide = canCollide;
  if (color) p.Color = color;
  p.Parent = Workspace;
  return p;
}

function killOnTouch(part: BasePart) {
  part.Touched.Connect((hit) => {
    const hum = hit.Parent?.FindFirstChildOfClass("Humanoid");
    if (hum) hum.Health = 0;
  });
}

function checkpointTrigger(cframe: CFrame, stage: number) {
  const t = makePart(`Checkpoint_${stage}`, new Vector3(6, 6, 1), cframe, new Color3(0, 1, 0), false);
  t.Transparency = 0.6;
  t.CanTouch = true;
  t.Touched.Connect((hit) => {
    const plr = Players.GetPlayerFromCharacter(hit.Parent as Model);
    if (!plr) return;
    checkpoints.set(plr, cframe.add(new Vector3(0, 4, 0)));
    print(`${plr.Name} reached checkpoint ${stage}`);
  });
}

function movingPlatform(a: CFrame, b: CFrame, size = new Vector3(8, 1, 8)) {
  const p = makePart("MovingPlatform", size, a, new Color3(0.7, 0.7, 1));
  p.Anchored = true;
  const tweenInfo = new TweenInfo(3, Enum.EasingStyle.Sine, Enum.EasingDirection.InOut, -1, true);
  TweenService.Create(p, tweenInfo, { CFrame: b }).Play();
  return p;
}

export function initObby() {
  const start = makePart("Start", new Vector3(20, 1, 20), new CFrame(0, 5, 0), new Color3(1, 1, 1));
  const lava1 = makePart("Lava", new Vector3(20, 1, 60), new CFrame(0, 0, -60), new Color3(1, 0, 0));
  killOnTouch(lava1);

  // Rising pads
  for (let i = 0; i < 5; i++) {
    makePart(`Pad_${i}`, new Vector3(6, 1, 6), new CFrame(-12 + i * 6, 6 + i * 2, -20 - i * 10), new Color3(0.8, 0.8, 0.8));
  }

  // Moving platform gap
  const mpA = new CFrame(20, 10, -40);
  const mpB = new CFrame(40, 10, -40);
  movingPlatform(mpA, mpB);

  // Finish + checkpoint
  const finish = makePart("Finish", new Vector3(16, 1, 16), new CFrame(50, 10, -80), new Color3(0.2, 0.9, 0.2));
  checkpointTrigger(finish.CFrame, 1);

  // Leaderstats & respawn at last checkpoint
  Players.PlayerAdded.Connect((plr: Player) => {
    const stats = new Instance("Folder");
    stats.Name = "leaderstats";
    stats.Parent = plr;

    const stage = new Instance("IntValue");
    stage.Name = "Stage";
    stage.Value = 0;
    stage.Parent = stats;

    plr.CharacterAdded.Connect((char: Model) => {
      const hrp = char.WaitForChild("HumanoidRootPart") as BasePart;
      const check = checkpoints.get(plr);
      hrp.CFrame = (check ?? start.CFrame.add(new Vector3(0, 4, 0)));
    });
  });
}
