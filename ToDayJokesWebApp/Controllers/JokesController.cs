using System;
using System.Collections.Generic;
using System.Linq;
using System.Security.Claims;
using System.Threading.Tasks;
using ToDayJokesWebApp.Data;
using ToDayJokesWebApp.Models;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.AspNetCore.Mvc.Rendering;
using Microsoft.AspNetCore.Razor.Language.Intermediate;
using Microsoft.AspNetCore.SignalR;
using Microsoft.EntityFrameworkCore;
using ToDayJokesWebApp.Data;

namespace JokesApplication.Controllers
{
	public class JokesController : Controller
	{
		private readonly ApplicationDbContext _context;

		public JokesController(ApplicationDbContext context)
		{
			_context = context;
		}

		// GET: Jokes
		public async Task<IActionResult> Index()
		{
			return View(await _context.Jokes.ToListAsync());
		}

		// POST: Jokes/ShowSearchResult
		public async Task<IActionResult> ShowSearchResult(string SearchPhrase)
		{
			return View("Index", await _context.Jokes
				.Where(j => j.JokeQuestion.Contains(SearchPhrase))
				.ToListAsync());
		}
		// MyProfile
		[Authorize]
		public async Task<IActionResult> Profile()
		{
			var email = User.Identity.Name;
			var userid = User.FindFirst(ClaimTypes.NameIdentifier)?.Value;

			ViewBag.Email = email;
			ViewBag.Userid = userid;

			return View();

		}
		// GET: Jokes/Details/5
		public async Task<IActionResult> Details(int? id)
		{
			if (id == null)
			{
				return NotFound();
			}

			var jokes = await _context.Jokes
				.Include(j => j.Comment).FirstOrDefaultAsync(m => m.Id == id);
			if (jokes == null)
			{
				return NotFound();
			}

			return View(jokes);
		}

		// GET: Jokes/Create
		[Authorize]
		public IActionResult Create()
		{
			return View();
		}

		// POST: Jokes/Create
		// To protect from overposting attacks, enable the specific properties you want to bind to.
		// For more details, see http://go.microsoft.com/fwlink/?LinkId=317598.
		[Authorize]
		[HttpPost]
		[ValidateAntiForgeryToken]
		public async Task<IActionResult> Create([Bind("Id,JokeQuestion,JokeAnswer")] Jokes jokes)
		{
			if (ModelState.IsValid)
			{
				_context.Add(jokes);
				await _context.SaveChangesAsync();
				return RedirectToAction(nameof(Index));
			}
			return View(jokes);
		}

		// GET: Jokes/Edit/5
		public async Task<IActionResult> Edit(int? id)
		{
			if (id == null)
			{
				return NotFound();
			}

			var jokes = await _context.Jokes.FindAsync(id);
			if (jokes == null)
			{
				return NotFound();
			}
			return View(jokes);
		}

		// POST: Jokes/Edit/5
		// To protect from overposting attacks, enable the specific properties you want to bind to.
		// For more details, see http://go.microsoft.com/fwlink/?LinkId=317598.
		[HttpPost]
		[ValidateAntiForgeryToken]
		public async Task<IActionResult> Edit(int id, [Bind("Id,JokeQuestion,JokeAnswer")] Jokes jokes)
		{
			if (id != jokes.Id)
			{
				return NotFound();
			}

			if (ModelState.IsValid)
			{
				try
				{
					_context.Update(jokes);
					await _context.SaveChangesAsync();
				}
				catch (DbUpdateConcurrencyException)
				{
					if (!JokesExists(jokes.Id))
					{
						return NotFound();
					}
					else
					{
						throw;
					}
				}
				return RedirectToAction(nameof(Index));
			}
			return View(jokes);
		}

		// GET: Jokes/Delete/5
		public async Task<IActionResult> Delete(int? id)
		{
			if (id == null)
			{
				return NotFound();
			}

			var jokes = await _context.Jokes
				.FirstOrDefaultAsync(m => m.Id == id);
			if (jokes == null)
			{
				return NotFound();
			}

			return View(jokes);
		}

		// POST: Jokes/Delete/5
		[HttpPost, ActionName("Delete")]
		[ValidateAntiForgeryToken]
		public async Task<IActionResult> DeleteConfirmed(int id)
		{
			var jokes = await _context.Jokes.FindAsync(id);
			if (jokes != null)
			{
				_context.Jokes.Remove(jokes);
			}

			await _context.SaveChangesAsync();
			return RedirectToAction(nameof(Index));
		}

		private bool JokesExists(int id)
		{
			return _context.Jokes.Any(e => e.Id == id);
		}
		// POST: Jokes/Like/5
		[Authorize]
		[HttpPost]
		public async Task<IActionResult> Like(int id)
		{
			var joke = await _context.Jokes.FindAsync(id);
			if (joke != null)
			{
				joke.Likes++;
				_context.Update(joke);
				await _context.SaveChangesAsync();
			}
			return RedirectToAction(nameof(Index));
		}

		// POST: Jokes/Dislike/5
		[HttpPost]
		public async Task<IActionResult> Dislike(int id)
		{
			var joke = await _context.Jokes.FindAsync(id);
			if (joke != null)
			{
				joke.Dislikes++;
				_context.Update(joke);
				await _context.SaveChangesAsync();
			}
			return RedirectToAction(nameof(Index));
		}
		// Comments
		[HttpPost]
		public async Task<IActionResult> AddComment(int jokeId, string Content)
		{
			var comment = new Comment
			{
				JokeId = jokeId,
				Content = Content,
				CreatedAt = DateTime.Now
			};
			_context.Add(comment);
			await _context.SaveChangesAsync();
			return RedirectToAction("Details", new { id = jokeId });
		}
	}
}