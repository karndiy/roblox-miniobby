local Players = game:GetService("Players")
local Workspace = game:GetService("Workspace")
local Debris = game:GetService("Debris")

local obby = Workspace:WaitForChild("Obby")
local startPad = obby:WaitForChild("Start")
local finishPad = obby:WaitForChild("Mission5"):WaitForChild("Finish")
local hallOfFame = obby:WaitForChild("HallOfFame")

local ROUND_DURATION = 600 -- seconds (10 min)
local INTERMISSION_DURATION = 10 -- seconds

local HOF_ORIGIN = Vector3.new(
	hallOfFame:GetAttribute("OriginX"),
	hallOfFame:GetAttribute("OriginY"),
	hallOfFame:GetAttribute("OriginZ")
)
local HOF_ROW_SPACING = hallOfFame:GetAttribute("RowSpacing")
local HOF_COLS = 4
local HOF_COL_SPACING = 50
local STATUE_SCALE = 10

local statusGui = startPad:FindFirstChild("RoundStatus")
local statusLabel = statusGui and statusGui:FindFirstChild("Text")

local currentRound = 0
local roundActive = false
local roundStartClock = 0
local finishedThisRound = {}
local hallOfFameCount = 0

local function setStatus(text)
	if statusLabel then
		statusLabel.Text = text
	end
end

local function getMissionStat(player)
	local leaderstats = player:FindFirstChild("leaderstats")
	return leaderstats and leaderstats:FindFirstChild("Mission")
end

local function formatTime(seconds)
	local m = math.floor(seconds / 60)
	local s = seconds % 60
	return string.format("%d:%05.2f", m, s)
end

local function resetPlayerForRound(player)
	local mission = getMissionStat(player)
	if mission then
		mission.Value = 0
	end
	player.RespawnLocation = startPad

	local character = player.Character
	local hrp = character and character:FindFirstChild("HumanoidRootPart")
	if hrp then
		hrp.CFrame = startPad.CFrame + Vector3.new(0, 4, 0)
	end
end

local function slotCFrame(index)
	local col = index % HOF_COLS
	local row = math.floor(index / HOF_COLS)
	local x = HOF_ORIGIN.X + row * HOF_ROW_SPACING
	local z = HOF_ORIGIN.Z + (col - (HOF_COLS - 1) / 2) * HOF_COL_SPACING
	return CFrame.new(x, HOF_ORIGIN.Y, z)
end

local function createStatue(player, character, elapsed)
	local index = hallOfFameCount
	hallOfFameCount += 1
	local base = slotCFrame(index)

	local pedestal = Instance.new("Part")
	pedestal.Name = "Pedestal_" .. player.Name
	pedestal.Size = Vector3.new(18, 3, 18)
	pedestal.Anchored = true
	pedestal.CanCollide = true
	pedestal.Material = Enum.Material.Metal
	pedestal.Color = Color3.fromRGB(212, 175, 55)
	pedestal.CFrame = base
	pedestal.Parent = hallOfFame

	local light = Instance.new("PointLight")
	light.Color = Color3.fromRGB(255, 223, 120)
	light.Range = 24
	light.Brightness = 3
	light.Parent = pedestal

	local gui = Instance.new("BillboardGui")
	gui.Name = "Nameplate"
	gui.Size = UDim2.new(0, 320, 0, 90)
	gui.StudsOffset = Vector3.new(0, 36, 0)
	gui.AlwaysOnTop = true
	gui.Parent = pedestal

	local label = Instance.new("TextLabel")
	label.Size = UDim2.new(1, 0, 1, 0)
	label.BackgroundTransparency = 1
	label.Text = string.format("\xF0\x9F\x8F\x86 %s\nRound %d \xE2\x80\x94 %s", player.Name, currentRound, formatTime(elapsed))
	label.TextScaled = true
	label.Font = Enum.Font.FredokaOne
	label.TextColor3 = Color3.new(1, 1, 1)
	label.TextStrokeTransparency = 0.2
	label.Parent = gui

	local statue = character:Clone()
	for _, inst in ipairs(statue:GetDescendants()) do
		if inst:IsA("Script") or inst:IsA("LocalScript") then
			inst:Destroy()
		elseif inst:IsA("Humanoid") then
			inst.PlatformStand = true
		elseif inst:IsA("BasePart") then
			inst.Anchored = true
			inst.CanCollide = false
			inst.Massless = true
		end
	end
	statue.Parent = hallOfFame
	statue:ScaleTo(STATUE_SCALE)

	local _, size = statue:GetBoundingBox()
	local feetY = base.Position.Y + 1.5
	local facing = CFrame.new(base.Position.X, feetY + size.Y / 2, base.Position.Z) * CFrame.Angles(0, math.pi, 0)
	statue:PivotTo(facing)

	local burst = Instance.new("Attachment")
	burst.Parent = pedestal
	local sparkle = Instance.new("ParticleEmitter")
	sparkle.Color = ColorSequence.new(Color3.fromRGB(255, 221, 120))
	sparkle.Lifetime = NumberRange.new(1, 2)
	sparkle.Rate = 0
	sparkle.Speed = NumberRange.new(8, 16)
	sparkle.SpreadAngle = Vector2.new(180, 180)
	sparkle.Parent = burst
	sparkle:Emit(60)
	Debris:AddItem(burst, 3)
end

finishPad.Touched:Connect(function(hit)
	if not roundActive then
		return
	end
	local character = hit.Parent
	local player = Players:GetPlayerFromCharacter(character)
	if not player or finishedThisRound[player] then
		return
	end
	finishedThisRound[player] = true

	player.RespawnLocation = finishPad
	local mission = getMissionStat(player)
	if mission then
		mission.Value = 5
	end

	local cue = finishPad:FindFirstChildWhichIsA("Sound")
	if cue then
		cue:Play()
	end

	createStatue(player, character, os.clock() - roundStartClock)
end)

Players.PlayerAdded:Connect(function(player)
	player.CharacterAdded:Connect(function(character)
		if roundActive then
			task.wait(0.1)
			local hrp = character:WaitForChild("HumanoidRootPart", 5)
			if hrp then
				hrp.CFrame = startPad.CFrame + Vector3.new(0, 4, 0)
			end
			local mission = getMissionStat(player)
			if mission then
				mission.Value = 0
			end
			player.RespawnLocation = startPad
		end
	end)
end)

task.spawn(function()
	while true do
		roundActive = false
		for t = INTERMISSION_DURATION, 1, -1 do
			setStatus(string.format("Next round starts in %ds", t))
			task.wait(1)
		end

		currentRound += 1
		finishedThisRound = {}
		for _, player in ipairs(Players:GetPlayers()) do
			resetPlayerForRound(player)
		end
		roundStartClock = os.clock()
		roundActive = true

		local timeLeft = ROUND_DURATION
		while timeLeft > 0 do
			setStatus(string.format("Round %d \xE2\x80\x94 %ds left", currentRound, timeLeft))
			task.wait(1)
			timeLeft -= 1
		end

		roundActive = false
		setStatus(string.format("Round %d finished!", currentRound))
		task.wait(2)
	end
end)
