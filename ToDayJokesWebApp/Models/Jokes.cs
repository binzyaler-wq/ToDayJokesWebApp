using System;

namespace ToDayJokesWebApp.Models
{
	public class Jokes
	{
		public int Id { get; set; }
		public string JokeQuestion { get; set; }
		public string JokeAnswer { get; set; }
		public int Likes { get; set; }
		public int Dislikes { get; set; }
		public List<Comment> Comment { get; set; } = new List<Comment>();
	}
}