local Players = game:GetService("Players")
local Workspace = game:GetService("Workspace")

local obby = Workspace:WaitForChild("Obby")

local function getMissionStat(player)
	local leaderstats = player:FindFirstChild("leaderstats")
	return leaderstats and leaderstats:FindFirstChild("Mission")
end

local function onCheckpointTouched(checkpoint, missionNumber, hit)
	local character = hit.Parent
	local player = Players:GetPlayerFromCharacter(character)
	if not player then
		return
	end

	player.RespawnLocation = checkpoint

	local mission = getMissionStat(player)
	if mission and mission.Value < missionNumber then
		mission.Value = missionNumber

		local cue = checkpoint:FindFirstChildWhichIsA("Sound")
		if cue then
			cue:Play()
		end
	end
end

for _, folder in ipairs(obby:GetChildren()) do
	if folder:IsA("Folder") and folder.Name:match("^Mission%d+$") then
		local missionNumber = tonumber(folder.Name:match("%d+"))

		local checkpoint = folder:FindFirstChild("Checkpoint")
		if checkpoint then
			checkpoint.Touched:Connect(function(hit)
				onCheckpointTouched(checkpoint, missionNumber, hit)
			end)
		end

		local finish = folder:FindFirstChild("Finish")
		if finish then
			finish.Touched:Connect(function(hit)
				onCheckpointTouched(finish, missionNumber, hit)
			end)
		end
	end
end
