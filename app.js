const express = require('express');
require('dotenv').config();
const mongoose = require('mongoose');
const methodOverride = require('method-override');
const session = require('express-session');
const connectMongo = require('connect-mongo');
const flash = require('connect-flash');
const passport = require('passport');
const LocalStrategy = require('passport-local').Strategy;
const app = express();
const ExpressError = require('./utils/expressError');
const listingRouter = require('./routes/listing');
const reviewRouter = require('./routes/reviews');
const userRouter = require('./routes/users');
const listingController = require('./controllers/listings');
const User = require('./models/user');
const Listing = require('./models/listing');
const port = process.env.PORT || 8080;
const path = require('path');
const SESSION_SECRET = process.env.SESSION_SECRET || 'wanderlust_session_secret';
const SESSION_STORE_CRYPTO_SECRET =
  process.env.SESSION_STORE_CRYPTO_SECRET || SESSION_SECRET;
const MONGODB_URI =
  process.env.MONGODB_URI ||
  process.env.ATLASDB_URL ||
  "mongodb://127.0.0.1:27017/wanderlust";

const MongoStore = connectMongo.default || connectMongo;
const sessionStore =
  typeof MongoStore.create === 'function'
    ? MongoStore.create({
        mongoUrl: MONGODB_URI,
        touchAfter: 24 * 3600,
        crypto: {
          secret: SESSION_STORE_CRYPTO_SECRET,
        },
      })
    : new MongoStore({
        mongoUrl: MONGODB_URI,
        touchAfter: 24 * 3600,
        crypto: {
          secret: SESSION_STORE_CRYPTO_SECRET,
        },
      });

sessionStore.on('error', (err) => {
  console.error('Session store error:', err);
});

app.set('view engine', 'ejs');
app.set('views', path.join(__dirname, 'views'));
app.use(express.urlencoded({ extended: true }));
app.use(methodOverride('_method'));
app.use(express.static(path.join(__dirname, 'public')));

const sessionOptions = {
  store: sessionStore,
  secret: SESSION_SECRET,
  resave: false,
  saveUninitialized: false,
  cookie: {
    httpOnly: true,
    maxAge: 1000 * 60 * 60 * 24 * 7,
  },
};

app.use(session(sessionOptions));
app.use(flash());
app.use(passport.initialize());
app.use(passport.session());

passport.use(new LocalStrategy(User.authenticate()));
passport.serializeUser(User.serializeUser());
passport.deserializeUser(User.deserializeUser());

app.use((req, res, next) => {
  res.locals.success = req.flash('success');
  res.locals.error = req.flash('error');
  res.locals.currUser = req.user;
  res.locals.currentUrl = req.originalUrl;
  next();
});

const normalizeError = (err) => {
  if (err.name === 'ValidationError') {
    const validationMessage = Object.values(err.errors)
      .map((error) => error.message)
      .join(', ');
    return new ExpressError(400, validationMessage || 'Validation failed.');
  }

  if (err.name === 'CastError') {
    return new ExpressError(400, `Invalid value for ${err.path}.`);
  }

  if (err.code === 11000) {
    return new ExpressError(409, 'Duplicate value detected.');
  }

  if (typeof err === 'string') {
    return new ExpressError(500, err);
  }

  if (!(err instanceof Error)) {
    return new ExpressError(500, 'Unknown server error.');
  }

  return err;
};

main().then(() => {
  console.log("Database connection successful");
  app.listen(port, () => {
    console.log(`Server is running on port: ${port}`);
  });
}).catch(err => {
  console.error("Database connection error:", err);
  process.exit(1);
});


async function main() {
  await mongoose.connect(MONGODB_URI, {
    serverSelectionTimeoutMS: 5000,
  });
  console.log("Connected to MongoDB");
  await assignDefaultOwnerToExistingListings();
}

async function assignDefaultOwnerToExistingListings() {
  let defaultOwner = await User.findOne({ username: 'rrnarode' });

  if (!defaultOwner) {
    defaultOwner = new User({
      firstName: 'Rr',
      lastName: 'Narode',
      username: 'rrnarode',
      email: 'rrnarode@example.com',
    });
    const defaultPassword = process.env.DEFAULT_OWNER_PASSWORD || 'ChangeMe@123';
    defaultOwner = await User.register(defaultOwner, defaultPassword);
    console.log('Created default owner user: rrnarode');
  }

  const updateResult = await Listing.updateMany(
    {
      $or: [{ owner: { $exists: false } }, { owner: null }],
    },
    { $set: { owner: defaultOwner._id } }
  );

  if (updateResult.modifiedCount > 0) {
    console.log(`Assigned rrnarode as owner to ${updateResult.modifiedCount} listing(s).`);
  }
}

app.get('/', (req, res, next) => {
  listingController.index(req, res).catch(next);
});

app.use('/listings', listingRouter);
app.use('/listings/:id/reviews', reviewRouter);
app.use('/', userRouter);

app.all('/{*path}', (req, res, next) => {
  next(new ExpressError(404, 'Page not found.'));
});

app.use((err, req, res, next) => {
  const normalizedError = normalizeError(err);
  const { statusCode = 500, message = 'Something went wrong.' } = normalizedError;
  res.status(statusCode).render('error.ejs', {
    statusCode,
    message,
    err: normalizedError,
  });
});

// app.get('/testlistings', async (req, res) => {
//   let testlisting = new Listing  ({
//     title: "Sample Listing",
//     description: "This is a sample listing for testing purposes.", 
//     image: "",
//     price: 100,
//     Location: "Sample Location",
//     Country: "Sample Country",

//   });

//   await sampleListings.save();
//   console.log("Sample listing saved to database");
//   res.send('Test listing created and saved to database');
//   });

process.on('unhandledRejection', (reason) => {
  console.error('Unhandled promise rejection:', reason);
});

process.on('uncaughtException', (error) => {
  console.error('Uncaught exception:', error);
  process.exit(1);
});
