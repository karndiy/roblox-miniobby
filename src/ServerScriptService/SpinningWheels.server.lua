local Players = game:GetService("Players")
local RunService = game:GetService("RunService")
local Workspace = game:GetService("Workspace")

local obby = Workspace:WaitForChild("Obby")

local spinners = {}
local lastHit = {}
local HIT_COOLDOWN = 1

for _, folder in ipairs(obby:GetChildren()) do
	if folder:IsA("Folder") then
		local names = folder:GetAttribute("SpinBarNames")
		if names and names ~= "" then
			for name in names:gmatch("[^,]+") do
				local bar = folder:FindFirstChild(name)
				if bar then
					table.insert(spinners, {
						part = bar,
						origin = bar.CFrame,
						speed = 90 + math.random(0, 40),
						angle = 0,
					})

					local hitSound = bar:FindFirstChild("Hit")
					bar.Touched:Connect(function(hit)
						local character = hit.Parent
						local player = character and Players:GetPlayerFromCharacter(character)
						if not player or not hitSound then
							return
						end
						local now = os.clock()
						if lastHit[player] and now - lastHit[player] < HIT_COOLDOWN then
							return
						end
						lastHit[player] = now
						hitSound:Play()
					end)
				end
			end
		end
	end
end

RunService.Heartbeat:Connect(function(dt)
	for _, spinner in ipairs(spinners) do
		spinner.angle += spinner.speed * dt
		spinner.part.CFrame = spinner.origin * CFrame.Angles(0, math.rad(spinner.angle), 0)
	end
end)
