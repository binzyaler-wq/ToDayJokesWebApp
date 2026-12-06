using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

[Authorize] // ✅ only once here
public class MyProfileController : Controller
{
	public IActionResult Index()
	{
		return View();
	}

	public IActionResult Settings()
	{
		return View();
	}
}