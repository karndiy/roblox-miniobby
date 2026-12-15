local RunService = game:GetService("RunService")
local Workspace = game:GetService("Workspace")

local obby = Workspace:WaitForChild("Obby")

local spinners = {}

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
