from flask import Flask, render_template, request, redirect, url_for, flash, session

app = Flask(__name__)
app.secret_key = 'ilovegoldenretrieverpuppies1515'  # Required for session and flashing messages

# In-memory storage for user accounts (for demo purposes)
users = {}

# Validation functions
def is_valid_school_email(email):
    return email.endswith('@santa-laurensia.sch.id')

def is_valid_password(password):
    return password.isalnum()

@app.route('/')
def login_page():
    return render_template('log-in.html')

@app.route('/login', methods=['POST'])
def login():
    email = request.form['email']
    password = request.form['password']

    # Check if the user exists and the password matches
    if email not in users or users[email] != password:
        flash('Invalid email or password.')
        return redirect(url_for('login_page'))

    # Store the email in the session to remember the user is logged in
    session['email'] = email
    return redirect(url_for('ml_page'))

@app.route('/ml')
def ml_page():
    # Check if the user is logged in
    if 'email' not in session:
        flash('Please log in first.')
        return redirect(url_for('login_page'))
    return render_template('index.html')

@app.route('/signup', methods=['GET', 'POST'])
def signup():
    if request.method == 'POST':
        email = request.form['email']
        password = request.form['password']

        # Validate the email and password
        if not is_valid_school_email(email):
            flash('Invalid email. Please use your school email.')
            return redirect(url_for('signup'))

        if not is_valid_password(password):
            flash('Password must only contain letters and numbers.')
            return redirect(url_for('signup'))

        # Check if the email is already registered
        if email in users:
            flash('Email is already registered. Please log in.')
            return redirect(url_for('login_page'))

        # Save the new user's email and password
        users[email] = password
        flash('Account created successfully! You can now log in.')
        return redirect(url_for('login_page'))

    return render_template('signup.htm')

@app.route('/logout')
def logout():
    # Clear the session to log out the user
    session.pop('email', None)
    flash('You have been logged out.')
    return redirect(url_for('login_page'))

if __name__ == '__main__':
    app.run(debug=True)
