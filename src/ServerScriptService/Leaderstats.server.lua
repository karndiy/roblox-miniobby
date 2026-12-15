local Players = game:GetService("Players")

Players.PlayerAdded:Connect(function(player)
	local leaderstats = Instance.new("Folder")
	leaderstats.Name = "leaderstats"
	leaderstats.Parent = player

	local mission = Instance.new("IntValue")
	mission.Name = "Mission"
	mission.Value = 0
	mission.Parent = leaderstats
end)
